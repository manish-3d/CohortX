import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Video, ExternalLink, Eye, Share2, Copy, Check } from "lucide-react";
import { io } from "socket.io-client";
import AppLayout from "../layout/AppLayout";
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
  const videoRef = useRef(null);
  const peer = useRef(null);
  const socketRef = useRef(null);
  const candidateQueue = useRef([]);
  const [liveInfo, setLiveInfo] = useState(null);
  const [streamStatus, setStreamStatus] = useState("Connecting to stream...");
  const [viewerCount, setViewerCount] = useState(1);
  const [copied, setCopied] = useState(false);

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

  function connect() {
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;
    let hostSocketId = null;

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
          targetId: hostSocketId,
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
      hostSocketId = hostId || null;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));

      while (candidateQueue.current.length > 0) {
        const queued = candidateQueue.current.shift();
        await pc.addIceCandidate(new RTCIceCandidate(queued));
      }

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("answer", { room, targetId: hostSocketId, answer });
    });

    socket.on("candidate", async ({ candidate }) => {
      if (!candidate) return;
      if (pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        candidateQueue.current.push(candidate);
      }
    });

    socket.on("stream-ended", () => {
      setStreamStatus("Host ended the live stream.");
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    });

    return () => {
      socket.emit("leave-stream", room);
      socket.disconnect();
      pc.close();
      candidateQueue.current = [];
    };
  }

  function handleShare() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AppLayout>
      <div style={{ minHeight: "100vh" }}>
        {/* Sticky Header */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 20,
            background: "var(--x-header-bg)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid var(--x-border)",
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <button
            onClick={() => navigate("/live")}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "transparent",
              border: "none",
              color: "var(--x-text)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div style={{ flex: 1 }}>
            <h1
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: "var(--x-text)",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {liveInfo?.title || "Watching Live Stream"}
              <span className="x-live-badge" style={{ fontSize: 9 }}>
                <span className="x-live-dot" /> LIVE
              </span>
            </h1>
            <div style={{ fontSize: 13, color: "var(--x-text-secondary)" }}>
              {liveInfo?.host ? `@${liveInfo.host.username}` : "CohortX Broadcast"}
            </div>
          </div>

          <button
            onClick={handleShare}
            className="x-btn-outline"
            style={{ height: 34, padding: "0 14px" }}
          >
            {copied ? <Check size={14} color="var(--pl-green-text)" /> : <Share2 size={14} />}
            {copied ? "Copied" : "Share"}
          </button>
        </header>

        {/* Video Canvas */}
        <div style={{ maxWidth: 860, margin: "20px auto", padding: "0 18px" }}>
          <div
            style={{
              background: "#0c0e12",
              borderRadius: 14,
              border: "1px solid var(--pl-border)",
              overflow: "hidden",
              position: "relative",
              aspectRatio: "16/9",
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
                  color: "#e5e7eb",
                  background: "rgba(12, 14, 18, 0.72)",
                  pointerEvents: "none",
                }}
              >
                <Video size={34} style={{ opacity: 0.7 }} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>{streamStatus}</span>
                <span style={{ fontSize: 12, color: "#9ca3af" }}>
                  <Eye size={12} style={{ display: "inline", verticalAlign: "middle" }} /> {viewerCount} in room
                </span>
              </div>
            )}
          </div>

          {/* Details & Zoom options */}
          <div
            style={{
              background: "var(--pl-surface)",
              border: "1px solid var(--pl-border)",
              borderRadius: 14,
              padding: 20,
              marginTop: 16,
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
                <h2 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 6px" }}>
                  {liveInfo?.title || "Live Builder Room"}
                </h2>
                <p style={{ fontSize: 13.5, color: "var(--pl-text-secondary)", margin: 0 }}>
                  {liveInfo?.description || "Live interactive developer session."}
                </p>
              </div>

              {liveInfo?.zoomJoinUrl && (
                <a
                  href={liveInfo.zoomJoinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="x-btn-primary"
                  style={{ height: 38, padding: "0 18px", textDecoration: "none" }}
                >
                  <Video size={16} />
                  Join Live Call
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
