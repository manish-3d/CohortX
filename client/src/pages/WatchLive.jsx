import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Video,
  Eye,
  Share2,
  Check,
  Mic,
  MicOff,
  Hand,
} from "lucide-react";
import { io } from "socket.io-client";
import AppLayout from "../layout/AppLayout";
import LiveStreamChat from "../components/LiveStreamChat";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const socketUrl =
  import.meta.env.VITE_API_URL ||
  (isLocalhost ? "http://localhost:10000" : "https://cohortx.onrender.com");

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export default function WatchLive() {
  const { room } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const videoRef = useRef(null);
  const peer = useRef(null);
  const socketRef = useRef(null);
  const hostSocketIdRef = useRef(null);
  const candidateQueue = useRef([]);
  const micStreamRef = useRef(null);
  const micSenderRef = useRef(null);

  const [liveInfo, setLiveInfo] = useState(null);
  const [streamStatus, setStreamStatus] = useState("Connecting to stream...");
  const [viewerCount, setViewerCount] = useState(1);
  const [copied, setCopied] = useState(false);

  // YouTube + IG-Live features
  const [chatMessages, setChatMessages] = useState([]);
  const [micState, setMicState] = useState("idle"); // 'idle' | 'requested' | 'granted' | 'live'

  useEffect(() => {
    loadLiveDetails();
    const cleanup = connect();

    return () => {
      cleanup();
      if (room && !room.startsWith("cohortx-")) {
        api.patch(`/live/${room}/view`, { change: -1 }).catch(() => {});
      }
    };
  }, [room]);

  async function loadLiveDetails() {
    try {
      const res = await api.get("/live");
      const match = (res.data || []).find((l) => l.id === room);
      if (match) {
        setLiveInfo(match);
        api.patch(`/live/${room}/view`, { change: 1 }).catch(() => {});
      }
    } catch (e) {
      console.error(e);
    }
  }

  function stopLocalMic() {
    if (micSenderRef.current && peer.current) {
      try {
        peer.current.removeTrack(micSenderRef.current);
      } catch {
        // ignore
      }
      micSenderRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
  }

  function connect() {
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peer.current = pc;

    pc.ontrack = (event) => {
      if (videoRef.current && event.streams?.[0]) {
        videoRef.current.srcObject = event.streams[0];
        setStreamStatus("connected");
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("candidate", {
          room,
          targetId: hostSocketIdRef.current,
          candidate: event.candidate,
        });
      }
    };

    socket.on("connect", () => {
      setStreamStatus("Waiting for host stream...");
      socket.emit("join-stream", { room, role: "viewer" });
    });

    socket.on("stream-viewers", ({ count }) => {
      if (typeof count === "number") {
        setViewerCount(count);
      }
    });

    socket.on("offer", async ({ offer, hostId }) => {
      if (!offer) return;
      hostSocketIdRef.current = hostId || null;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));

      while (candidateQueue.current.length > 0) {
        const queued = candidateQueue.current.shift();
        await pc.addIceCandidate(new RTCIceCandidate(queued));
      }

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("answer", { room, targetId: hostSocketIdRef.current, answer });
    });

    socket.on("answer", async ({ answer }) => {
      if (answer && pc.signalingState === "have-local-offer") {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socket.on("candidate", async ({ candidate }) => {
      if (!candidate) return;
      if (pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        candidateQueue.current.push(candidate);
      }
    });

    socket.on("stream-chat", (message) => {
      if (!message) return;
      setChatMessages((prev) => [...prev.slice(-100), message]);
    });

    socket.on("mic-granted", () => {
      setMicState("granted");
    });

    socket.on("mic-revoked", () => {
      stopLocalMic();
      setMicState("idle");
    });

    socket.on("stream-ended", () => {
      stopLocalMic();
      setMicState("idle");
      setStreamStatus("Host ended the live stream.");
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    });

    return () => {
      stopLocalMic();
      socket.emit("leave-stream", room);
      socket.disconnect();
      pc.close();
      candidateQueue.current = [];
    };
  }

  function handleRequestMic() {
    if (!socketRef.current) return;
    socketRef.current.emit("request-mic", {
      room,
      user: {
        id: user?.id,
        username: user?.username || "builder",
        avatar: user?.avatar,
      },
    });
    setMicState("requested");
  }

  async function toggleSpeakerMic() {
    if (micState === "live") {
      stopLocalMic();
      setMicState("granted");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const track = stream.getAudioTracks()[0];
      if (peer.current && track) {
        micSenderRef.current = peer.current.addTrack(track, stream);
        const offer = await peer.current.createOffer();
        await peer.current.setLocalDescription(offer);
        socketRef.current?.emit("offer", {
          room,
          targetId: hostSocketIdRef.current,
          offer,
        });
      }
      setMicState("live");
    } catch (err) {
      alert("Microphone access denied: " + err.message);
    }
  }

  function sendChatMessage(text) {
    if (!socketRef.current) return;
    socketRef.current.emit("stream-chat", {
      room,
      message: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        username: user?.username || "builder",
        avatar: user?.avatar,
        text,
        role: micState === "live" || micState === "granted" ? "speaker" : "viewer",
      },
    });
  }

  function handleShare() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AppLayout>
      <div style={{ minHeight: "100vh", background: "var(--pl-canvas, #f9fafb)" }}>
        {/* Sticky White & Green Header */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 20,
            background: "var(--pl-header-bg)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid var(--pl-border)",
            padding: "10px 18px",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <button
            onClick={() => navigate("/live")}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "transparent",
              border: "1px solid var(--pl-border)",
              color: "var(--pl-text)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div style={{ flex: 1 }}>
            <h1
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: "var(--pl-text)",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {liveInfo?.title || "Developer Live Stream"}
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#ffffff",
                  background: "#00aa45",
                  padding: "2px 8px",
                  borderRadius: 999,
                }}
              >
                ● LIVE
              </span>
            </h1>
            <div style={{ fontSize: 12.5, color: "var(--pl-text-secondary)" }}>
              {liveInfo?.host ? `@${liveInfo.host.username}` : "CohortX Live Room"}
            </div>
          </div>

          <button
            onClick={handleShare}
            className="x-btn-outline"
            style={{ height: 34, padding: "0 14px" }}
          >
            {copied ? <Check size={14} color="#00aa45" /> : <Share2 size={14} />}
            {copied ? "Copied" : "Share"}
          </button>
        </header>

        {/* YouTube-Style 2-Column Theater + Live Chat */}
        <div
          style={{
            maxWidth: 1120,
            margin: "20px auto",
            padding: "0 18px 32px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 18,
            alignItems: "start",
          }}
        >
          {/* Left Main Video + IG-Live Stage Controls */}
          <div style={{ gridColumn: "span 1" }}>
            <div
              style={{
                background: "#ffffff",
                borderRadius: 14,
                border: "1px solid var(--pl-border)",
                overflow: "hidden",
                position: "relative",
                aspectRatio: "16/9",
                boxShadow: "var(--pl-shadow-sm)",
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                controls
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
              {streamStatus !== "connected" && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    color: "var(--pl-text)",
                    background: "var(--pl-surface-soft, #f9fafb)",
                    pointerEvents: "none",
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      background: "rgba(0, 170, 69, 0.1)",
                      color: "#00aa45",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Video size={24} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{streamStatus}</span>
                  <span style={{ fontSize: 12, color: "var(--pl-text-secondary)" }}>
                    <Eye size={12} style={{ display: "inline", verticalAlign: "middle" }} /> {viewerCount} watching
                  </span>
                </div>
              )}
            </div>

            {/* Stream Info & IG-Live Mic Request Bar */}
            <div
              style={{
                background: "var(--pl-surface, #ffffff)",
                border: "1px solid var(--pl-border)",
                borderRadius: 14,
                padding: 18,
                marginTop: 14,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 4px", color: "var(--pl-text)" }}>
                    {liveInfo?.title || "Live Builder Room"}
                  </h2>
                  <p style={{ fontSize: 13, color: "var(--pl-text-secondary)", margin: 0 }}>
                    {liveInfo?.description || "Live interactive developer session."}
                  </p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {micState === "idle" && (
                    <button
                      type="button"
                      onClick={handleRequestMic}
                      style={{
                        height: 36,
                        padding: "0 14px",
                        borderRadius: 999,
                        border: "1px solid rgba(0, 170, 69, 0.35)",
                        background: "rgba(0, 170, 69, 0.09)",
                        color: "#008a37",
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Hand size={14} />
                      Request Mic
                    </button>
                  )}

                  {micState === "requested" && (
                    <span
                      style={{
                        height: 36,
                        padding: "0 14px",
                        borderRadius: 999,
                        border: "1px solid var(--pl-border)",
                        background: "var(--pl-surface-soft)",
                        color: "var(--pl-text-secondary)",
                        fontWeight: 600,
                        fontSize: 12.5,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Hand size={14} color="#00aa45" />
                      Mic Requested...
                    </span>
                  )}

                  {(micState === "granted" || micState === "live") && (
                    <button
                      type="button"
                      onClick={toggleSpeakerMic}
                      style={{
                        height: 36,
                        padding: "0 16px",
                        borderRadius: 999,
                        border: "none",
                        background: micState === "live" ? "#00aa45" : "#0d0f12",
                        color: "#ffffff",
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {micState === "live" ? <Mic size={14} /> : <MicOff size={14} />}
                      {micState === "live" ? "Mic Live (Click to Mute)" : "Mic Approved! Turn On"}
                    </button>
                  )}

                  {liveInfo?.zoomJoinUrl && (
                    <a
                      href={liveInfo.zoomJoinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="x-btn-primary"
                      style={{ height: 36, padding: "0 16px", textDecoration: "none" }}
                    >
                      <Video size={15} />
                      Join Zoom Call
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: White & Green YouTube-Style Live Chat */}
          <LiveStreamChat
            messages={chatMessages}
            onSendMessage={sendChatMessage}
            viewerCount={viewerCount}
            title="Live Developer Chat"
          />
        </div>
      </div>
    </AppLayout>
  );
}
