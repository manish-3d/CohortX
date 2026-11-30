import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Video, ExternalLink, Eye, Share2, Copy, Check } from "lucide-react";
import { io } from "socket.io-client";
import AppLayout from "../layout/AppLayout";
import api from "../services/api";

const socketUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function WatchLive() {
  const { room } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const peer = useRef(null);
  const [liveInfo, setLiveInfo] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadLiveDetails();
    connect();

    return () => {
      // update viewer count -1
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
        // increment viewer count
        api.patch(`/live/${room}/view`, { change: 1 }).catch(() => {});
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function connect() {
    const socket = io(socketUrl);

    socket.emit("join-stream", room);
    peer.current = new RTCPeerConnection();

    peer.current.ontrack = (event) => {
      if (videoRef.current) {
        videoRef.current.srcObject = event.streams[0];
      }
    };

    peer.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("candidate", { room, candidate: event.candidate });
      }
    };

    socket.on("offer", async (data) => {
      await peer.current.setRemoteDescription(data.offer);
      const answer = await peer.current.createAnswer();
      await peer.current.setLocalDescription(answer);
      socket.emit("answer", { room, answer });
    });

    socket.on("candidate", async (data) => {
      if (data.candidate) {
        await peer.current.addIceCandidate(data.candidate);
      }
    });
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
