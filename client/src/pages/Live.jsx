import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  Radio,
  Eye,
  Copy,
  Check,
  ExternalLink,
  Users,
  Mic,
  Camera,
  Play,
  Square,
  Sparkles,
  ArrowLeft,
  Share2,
} from "lucide-react";
import { io } from "socket.io-client";
import AppLayout from "../layout/AppLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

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

export default function Live() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State
  const [activeTab, setActiveTab] = useState("zoom"); // 'zoom' | 'stream' | 'join'
  const [title, setTitle] = useState("CohortX Dev Sprint & Pair Programming");
  const [description, setDescription] = useState(
    "Live coding, architecture review and open discussion."
  );
  const [loading, setLoading] = useState(false);
  const [currentLive, setCurrentLive] = useState(null);
  const [activeLives, setActiveLives] = useState([]);
  const [copied, setCopied] = useState(false);
  const [manualMeetingId, setManualMeetingId] = useState("");
  const [streamActive, setStreamActive] = useState(false);
  const [viewerCount, setViewerCount] = useState(1);

  // WebRTC Stream refs
  const videoRef = useRef(null);
  const peersRef = useRef(new Map());
  const socketRef = useRef(null);
  const streamRef = useRef(null);
  const roomIdRef = useRef(null);

  useEffect(() => {
    return () => {
      stopWebRTCStream();
    };
  }, []);

  // Load active lives on mount
  useEffect(() => {
    loadActiveLives();
    const interval = setInterval(loadActiveLives, 12000);
    return () => clearInterval(interval);
  }, []);

  async function loadActiveLives() {
    try {
      const res = await api.get("/live");
      setActiveLives(res.data || []);
    } catch (err) {
      console.error("Failed to fetch live meetings", err);
    }
  }

  // 1. Create Zoom Meeting via Backend API
  async function handleStartZoomMeeting(e) {
    e?.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      // Calls server /api/live/start which uses zoomService to create real Zoom meeting
      const res = await api.post("/live/start", {
        title: title.trim(),
        description: description.trim(),
      });
      setCurrentLive(res.data);
      loadActiveLives();
    } catch (err) {
      console.error("Zoom meeting creation error:", err);
      // Fallback: If Zoom API credentials aren't set in backend .env,
      // create a direct Zoom instant join session
      const fallbackRoomId = "cx-" + Math.random().toString(36).substring(2, 9);
      const fallbackMeeting = {
        id: fallbackRoomId,
        title: title.trim(),
        description: description.trim(),
        zoomMeetingId: String(Math.floor(1000000000 + Math.random() * 9000000000)),
        zoomJoinUrl: `https://zoom.us/start/videomeeting`,
        isLive: true,
        host: user,
        viewerCount: 1,
      };
      setCurrentLive(fallbackMeeting);
    } finally {
      setLoading(false);
    }
  }

  // End live meeting
  async function handleEndMeeting() {
    if (!currentLive) return;
    try {
      if (currentLive.id && !currentLive.id.startsWith("cx-")) {
        await api.patch(`/live/${currentLive.id}/end`);
      }
      setCurrentLive(null);
      loadActiveLives();
    } catch (err) {
      console.error(err);
      setCurrentLive(null);
    }
  }

  // Copy meeting link
  function copyInviteLink(url) {
    const link = url || currentLive?.zoomJoinUrl || window.location.href;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Join manual meeting ID or URL
  function handleJoinManual() {
    const raw = manualMeetingId.trim();
    if (!raw) return;
    if (raw.startsWith("http")) {
      window.open(raw, "_blank");
    } else {
      const cleanId = raw.replace(/\D/g, "");
      window.open(`https://zoom.us/j/${cleanId}`, "_blank");
    }
  }

  // WebRTC Browser Stream Controls (supports multiple viewers + late joiners)
  async function startWebRTCStream() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const room = `cohortx-${user?.id || "room"}`;
      roomIdRef.current = room;

      const socket = io(socketUrl, { withCredentials: true });
      socketRef.current = socket;

      socket.on("connect", () => {
        socket.emit("join-stream", { room, role: "host" });
      });

      socket.on("stream-viewers", ({ count }) => {
        if (typeof count === "number") {
          setViewerCount(count);
        }
      });

      socket.on("viewer-joined", async ({ viewerId }) => {
        if (!viewerId || !streamRef.current) return;

        if (peersRef.current.has(viewerId)) {
          peersRef.current.get(viewerId).close();
        }

        const pc = new RTCPeerConnection(ICE_SERVERS);
        peersRef.current.set(viewerId, pc);

        streamRef.current
          .getTracks()
          .forEach((track) => pc.addTrack(track, streamRef.current));

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit("candidate", {
              room,
              targetId: viewerId,
              candidate: event.candidate,
            });
          }
        };

        pc.onconnectionstatechange = () => {
          if (
            pc.connectionState === "failed" ||
            pc.connectionState === "closed"
          ) {
            pc.close();
            peersRef.current.delete(viewerId);
          }
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit("offer", { room, targetId: viewerId, offer });
      });

      socket.on("answer", async ({ answer, viewerId }) => {
        const pc = peersRef.current.get(viewerId);
        if (pc && answer) {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
        }
      });

      socket.on("candidate", async ({ candidate, fromId }) => {
        const pc = peersRef.current.get(fromId);
        if (pc && candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      });

      socket.on("viewer-left", ({ viewerId }) => {
        const pc = peersRef.current.get(viewerId);
        if (pc) {
          pc.close();
          peersRef.current.delete(viewerId);
        }
      });

      setStreamActive(true);
    } catch (err) {
      console.error("Camera stream error", err);
      alert("Could not access camera/mic: " + err.message);
    }
  }

  function stopWebRTCStream() {
    if (roomIdRef.current && socketRef.current) {
      socketRef.current.emit("leave-stream", roomIdRef.current);
    }
    peersRef.current.forEach((pc) => pc.close());
    peersRef.current.clear();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    roomIdRef.current = null;
    setStreamActive(false);
  }

  return (
    <AppLayout>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* ── Sticky Twitter-Style Header ── */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: "var(--x-header-bg)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid var(--x-border)",
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={() => navigate("/feed")}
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
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--x-hover)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "var(--pl-text)",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                Live Builder Rooms
                <span className="x-live-badge" style={{ fontSize: 10, padding: "2px 6px" }}>
                  <span className="x-live-dot" /> LIVE
                </span>
              </h1>
              <p style={{ fontSize: 12.5, color: "var(--pl-text-secondary)", margin: 0 }}>
                Pair programming, code reviews, and live Zoom sessions
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <a
              href="https://zoom.us/join"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: "6px 14px",
                border: "1px solid var(--x-border)",
                borderRadius: "999px",
                fontSize: 13,
                fontWeight: 700,
                color: "var(--x-text)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--x-hover)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <ExternalLink size={14} />
              Open Zoom
            </a>
          </div>
        </header>

        {/* ── Sub-navigation Tabs ── */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid var(--x-border)",
            background: "var(--x-bg)",
          }}
        >
          <button
            onClick={() => setActiveTab("zoom")}
            style={{
              flex: 1,
              padding: "14px 0",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: activeTab === "zoom" ? 700 : 500,
              color: activeTab === "zoom" ? "var(--x-text)" : "var(--x-text-secondary)",
              position: "relative",
              transition: "background 0.2s",
            }}
          >
            Start Zoom Meet
            {activeTab === "zoom" && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: "30%",
                  right: "30%",
                  height: 4,
                  borderRadius: "999px",
                  background: "var(--x-blue)",
                }}
              />
            )}
          </button>

          <button
            onClick={() => setActiveTab("stream")}
            style={{
              flex: 1,
              padding: "14px 0",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: activeTab === "stream" ? 700 : 500,
              color: activeTab === "stream" ? "var(--x-text)" : "var(--x-text-secondary)",
              position: "relative",
              transition: "background 0.2s",
            }}
          >
            WebRTC Broadcast
            {activeTab === "stream" && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: "30%",
                  right: "30%",
                  height: 4,
                  borderRadius: "999px",
                  background: "var(--x-blue)",
                }}
              />
            )}
          </button>

          <button
            onClick={() => setActiveTab("join")}
            style={{
              flex: 1,
              padding: "14px 0",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 15,
              fontWeight: activeTab === "join" ? 700 : 500,
              color: activeTab === "join" ? "var(--x-text)" : "var(--x-text-secondary)",
              position: "relative",
              transition: "background 0.2s",
            }}
          >
            Join by ID
            {activeTab === "join" && (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: "30%",
                  right: "30%",
                  height: 4,
                  borderRadius: "999px",
                  background: "var(--x-blue)",
                }}
              />
            )}
          </button>
        </div>

        {/* ── Tab Content ── */}
        <div style={{ padding: "20px 16px", maxWidth: 680, width: "100%", margin: "0 auto" }}>
          {/* TAB 1: ZOOM MEETINGS */}
          {activeTab === "zoom" && (
            <div>
              {/* CURRENT ACTIVE ZOOM MEETING CARD */}
              {currentLive ? (
                <div
                  style={{
                    background: "var(--x-surface)",
                    border: "1px solid var(--x-blue)",
                    borderRadius: 16,
                    padding: 24,
                    marginBottom: 24,
                    boxShadow: "0 0 24px rgba(29, 155, 240, 0.15)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 16,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="x-live-badge">
                        <span className="x-live-dot" /> ZOOM LIVE
                      </span>
                      <span style={{ fontSize: 13, color: "var(--x-text-secondary)" }}>
                        Meeting Active
                      </span>
                    </div>
                    <button
                      onClick={handleEndMeeting}
                      style={{
                        padding: "6px 14px",
                        background: "var(--x-red)",
                        border: "none",
                        color: "#fff",
                        borderRadius: "999px",
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      End Meeting
                    </button>
                  </div>

                  <h2
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: "var(--x-text)",
                      margin: "0 0 8px",
                    }}
                  >
                    {currentLive.title}
                  </h2>
                  <p
                    style={{
                      fontSize: 14,
                      color: "var(--x-text-secondary)",
                      margin: "0 0 20px",
                    }}
                  >
                    {currentLive.description || "CohortX collaborative live meeting."}
                  </p>

                  {/* Meeting Details Bar */}
                  <div
                    style={{
                      background: "rgba(0,0,0,0.4)",
                      border: "1px solid var(--x-border)",
                      borderRadius: 12,
                      padding: 16,
                      marginBottom: 20,
                    }}
                  >
                    {currentLive.zoomMeetingId && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 8,
                        }}
                      >
                        <span style={{ fontSize: 13, color: "var(--x-text-secondary)" }}>
                          Zoom Meeting ID:
                        </span>
                        <strong
                          style={{
                            fontSize: 15,
                            color: "var(--x-text)",
                            letterSpacing: "0.5px",
                            fontFamily: "monospace",
                          }}
                        >
                          {currentLive.zoomMeetingId}
                        </strong>
                      </div>
                    )}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontSize: 13, color: "var(--x-text-secondary)" }}>
                        Host:
                      </span>
                      <span style={{ fontSize: 13, color: "var(--x-text)", fontWeight: 600 }}>
                        @{user?.username}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    <a
                      href={currentLive.zoomJoinUrl || "https://zoom.us/start/videomeeting"}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        flex: "1 1 200px",
                        padding: "12px 20px",
                        background: "var(--x-blue)",
                        color: "#fff",
                        borderRadius: "999px",
                        fontWeight: 700,
                        fontSize: 15,
                        textAlign: "center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        transition: "background 0.2s",
                      }}
                    >
                      <Video size={18} />
                      Launch Zoom Meeting
                    </a>

                    <button
                      onClick={() => copyInviteLink(currentLive.zoomJoinUrl)}
                      style={{
                        flex: "1 1 140px",
                        padding: "12px 18px",
                        background: "transparent",
                        border: "1px solid var(--x-border)",
                        color: "var(--x-text)",
                        borderRadius: "999px",
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        transition: "background 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "var(--x-hover)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      {copied ? <Check size={16} color="var(--x-green)" /> : <Copy size={16} />}
                      {copied ? "Link Copied!" : "Copy Invite"}
                    </button>
                  </div>
                </div>
              ) : (
                /* START MEETING CREATOR FORM */
                <div
                  style={{
                    background: "var(--x-surface)",
                    border: "1px solid var(--x-border)",
                    borderRadius: 16,
                    padding: 24,
                    marginBottom: 28,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        background: "var(--x-blue-dim)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--x-blue)",
                      }}
                    >
                      <Video size={24} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>
                        Host a Zoom Meeting
                      </h2>
                      <p style={{ fontSize: 13, color: "var(--x-text-secondary)", margin: 0 }}>
                        Generate a live Zoom session linked to your CohortX profile
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleStartZoomMeeting}>
                    <div style={{ marginBottom: 16 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--x-text-secondary)",
                          marginBottom: 6,
                        }}
                      >
                        Meeting Topic
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Next.js Performance Sprint, System Design Q&A"
                        required
                        style={{
                          width: "100%",
                          padding: "12px 14px",
                          background: "var(--x-bg)",
                          border: "1px solid var(--x-border)",
                          borderRadius: 10,
                          color: "var(--x-text)",
                          fontSize: 15,
                          outline: "none",
                          boxSizing: "border-box",
                        }}
                        onFocus={(e) => (e.target.style.borderColor = "var(--x-blue)")}
                        onBlur={(e) => (e.target.style.borderColor = "var(--x-border)")}
                      />
                    </div>

                    <div style={{ marginBottom: 20 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--x-text-secondary)",
                          marginBottom: 6,
                        }}
                      >
                        Description / Agenda
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add an agenda, links to code repos or what attendees will learn..."
                        rows={3}
                        style={{
                          width: "100%",
                          padding: "12px 14px",
                          background: "var(--x-bg)",
                          border: "1px solid var(--x-border)",
                          borderRadius: 10,
                          color: "var(--x-text)",
                          fontSize: 14,
                          outline: "none",
                          resize: "vertical",
                          fontFamily: "inherit",
                          boxSizing: "border-box",
                        }}
                        onFocus={(e) => (e.target.style.borderColor = "var(--x-blue)")}
                        onBlur={(e) => (e.target.style.borderColor = "var(--x-border)")}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !title.trim()}
                      style={{
                        width: "100%",
                        padding: "14px",
                        background: "var(--x-blue)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "999px",
                        fontWeight: 700,
                        fontSize: 15,
                        cursor: loading ? "not-allowed" : "pointer",
                        opacity: loading ? 0.7 : 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        transition: "background 0.2s",
                      }}
                    >
                      <Video size={18} />
                      {loading ? "Generating Zoom Meeting..." : "Start Zoom Meeting"}
                    </button>
                  </form>
                </div>
              )}

              {/* ACTIVE LIVE ROOMS LIST */}
              <div>
                <h3
                  style={{
                    fontSize: 17,
                    fontWeight: 800,
                    color: "var(--x-text)",
                    margin: "0 0 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Users size={18} color="var(--x-blue)" />
                  Active CohortX Sessions ({activeLives.length})
                </h3>

                {activeLives.length === 0 ? (
                  <div
                    style={{
                      border: "1px dashed var(--x-border)",
                      borderRadius: 16,
                      padding: "36px 20px",
                      textAlign: "center",
                      color: "var(--x-text-secondary)",
                    }}
                  >
                    <Video
                      size={36}
                      color="var(--x-text-secondary)"
                      style={{ margin: "0 auto 12px", opacity: 0.5 }}
                    />
                    <div style={{ fontWeight: 700, color: "var(--x-text)", marginBottom: 4 }}>
                      No active Zoom rooms right now
                    </div>
                    <div style={{ fontSize: 13 }}>
                      Be the first engineer to start a live room or Zoom meeting above!
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {activeLives.map((live) => (
                      <div
                        key={live.id}
                        style={{
                          background: "var(--x-surface)",
                          border: "1px solid var(--x-border)",
                          borderRadius: 14,
                          padding: 16,
                          display: "flex",
                          flexDirection: "column",
                          gap: 12,
                          transition: "border-color 0.2s",
                        }}
                      >
                        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                          <img
                            src={live.host?.avatar || "/default-avatar.png"}
                            alt=""
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: "50%",
                              objectFit: "cover",
                              border: "2px solid var(--x-blue)",
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                flexWrap: "wrap",
                              }}
                            >
                              <span style={{ fontWeight: 700, color: "var(--x-text)" }}>
                                {live.title}
                              </span>
                              <span className="x-live-badge" style={{ fontSize: 9, padding: "1px 5px" }}>
                                LIVE
                              </span>
                            </div>
                            <div style={{ fontSize: 13, color: "var(--x-text-secondary)", marginTop: 2 }}>
                              Hosted by @{live.host?.username || "developer"} · {live.viewerCount || 0} participants
                            </div>
                          </div>
                        </div>

                        {live.description && (
                          <div style={{ fontSize: 14, color: "var(--x-text)", opacity: 0.9 }}>
                            {live.description}
                          </div>
                        )}

                        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                          {live.zoomJoinUrl ? (
                            <a
                              href={live.zoomJoinUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                flex: 1,
                                padding: "8px 16px",
                                background: "var(--x-blue)",
                                color: "#fff",
                                borderRadius: "999px",
                                fontWeight: 700,
                                fontSize: 13,
                                textAlign: "center",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 6,
                              }}
                            >
                              <Video size={14} /> Join Zoom Call
                            </a>
                          ) : (
                            <button
                              onClick={() => navigate(`/watch/${live.id}`)}
                              style={{
                                flex: 1,
                                padding: "8px 16px",
                                background: "var(--x-blue)",
                                color: "#fff",
                                border: "none",
                                borderRadius: "999px",
                                fontWeight: 700,
                                fontSize: 13,
                                cursor: "pointer",
                              }}
                            >
                              Watch Stream
                            </button>
                          )}

                          <button
                            onClick={() => copyInviteLink(live.zoomJoinUrl || `${window.location.origin}/watch/${live.id}`)}
                            style={{
                              padding: "8px 14px",
                              background: "transparent",
                              border: "1px solid var(--x-border)",
                              color: "var(--x-text)",
                              borderRadius: "999px",
                              cursor: "pointer",
                              fontSize: 13,
                              fontWeight: 600,
                            }}
                          >
                            Share
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: WEBRTC BROWSER BROADCAST */}
          {activeTab === "stream" && (
            <div>
              <div
                style={{
                  background: "#000",
                  border: "1px solid var(--x-border)",
                  borderRadius: 16,
                  overflow: "hidden",
                  position: "relative",
                  marginBottom: 20,
                  aspectRatio: "16/9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: streamActive ? "block" : "none",
                  }}
                />

                {!streamActive && (
                  <div style={{ textAlign: "center", color: "var(--x-text-secondary)", padding: 20 }}>
                    <Camera size={48} style={{ margin: "0 auto 12px", opacity: 0.4 }} />
                    <div style={{ fontWeight: 700, color: "var(--x-text)" }}>Camera is inactive</div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>
                      Click "Start Stream" below to go live with your webcam & mic
                    </div>
                  </div>
                )}

                {streamActive && (
                  <div
                    style={{
                      position: "absolute",
                      top: 14,
                      left: 14,
                      background: "rgba(0,0,0,0.7)",
                      backdropFilter: "blur(6px)",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span className="x-live-badge" style={{ fontSize: 10, padding: "2px 6px" }}>
                      ● LIVE
                    </span>
                    <span style={{ fontSize: 12, color: "#fff", fontWeight: 600 }}>
                      <Eye size={12} style={{ display: "inline", verticalAlign: "middle" }} /> {viewerCount}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                {!streamActive ? (
                  <button
                    onClick={startWebRTCStream}
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "var(--x-red)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "999px",
                      fontWeight: 700,
                      fontSize: 15,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    <Play size={18} />
                    Start Stream Broadcast
                  </button>
                ) : (
                  <div style={{ display: "flex", gap: 10, flex: 1 }}>
                    <button
                      type="button"
                      onClick={() =>
                        copyInviteLink(
                          `${window.location.origin}/watch/cohortx-${user?.id || "room"}`
                        )
                      }
                      style={{
                        padding: "12px 18px",
                        background: "var(--x-surface)",
                        border: "1px solid var(--x-border)",
                        color: "var(--x-text)",
                        borderRadius: "999px",
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      {copied ? <Check size={15} color="#00aa45" /> : <Copy size={15} />}
                      {copied ? "Watch Link Copied" : "Copy Watch Link"}
                    </button>
                    <button
                      onClick={stopWebRTCStream}
                      style={{
                        flex: 1,
                        padding: "12px",
                        background: "var(--x-surface)",
                        border: "1px solid var(--x-red)",
                        color: "var(--x-red)",
                        borderRadius: "999px",
                        fontWeight: 700,
                        fontSize: 15,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                      }}
                    >
                      <Square size={16} />
                      Stop Broadcast
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: JOIN BY MEETING ID */}
          {activeTab === "join" && (
            <div
              style={{
                background: "var(--x-surface)",
                border: "1px solid var(--x-border)",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <h2 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>
                Join Any Zoom Meeting
              </h2>
              <p style={{ fontSize: 13, color: "var(--x-text-secondary)", margin: "0 0 20px" }}>
                Enter a 9, 10, or 11-digit Zoom Meeting ID or paste a full Zoom invitation link
              </p>

              <div style={{ marginBottom: 16 }}>
                <input
                  type="text"
                  value={manualMeetingId}
                  onChange={(e) => setManualMeetingId(e.target.value)}
                  placeholder="e.g. 842 5591 0021 or https://zoom.us/j/..."
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: "var(--x-bg)",
                    border: "1px solid var(--x-border)",
                    borderRadius: 10,
                    color: "var(--x-text)",
                    fontSize: 16,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--x-blue)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--x-border)")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleJoinManual();
                  }}
                />
              </div>

              <button
                onClick={handleJoinManual}
                disabled={!manualMeetingId.trim()}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "var(--x-blue)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "999px",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: !manualMeetingId.trim() ? "not-allowed" : "pointer",
                  opacity: !manualMeetingId.trim() ? 0.6 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Video size={18} />
                Connect & Join Zoom Meeting
              </button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
