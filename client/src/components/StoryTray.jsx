import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Send,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function StoryTray() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState("");
  const [replySent, setReplySent] = useState(false);
  const timerRef = useRef(null);

  const activeStory = activeIndex === null ? null : stories[activeIndex];

  useEffect(() => {
    loadStories();
  }, []);

  async function loadStories() {
    try {
      const res = await api.get("/stories");
      setStories(res.data || []);
    } catch (err) {
      console.error("Failed to load stories", err);
    }
  }

  // Auto-progress timer for active story (5 seconds duration)
  useEffect(() => {
    if (activeIndex === null) {
      setProgress(0);
      return;
    }

    setProgress(0);
    const duration = 5000;
    const interval = 50;
    const step = (interval / duration) * 100;

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timerRef.current);
          showNext();
          return 0;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timerRef.current);
  }, [activeIndex, stories.length]);

  function closeStory() {
    clearInterval(timerRef.current);
    setActiveIndex(null);
    setProgress(0);
    setReplyText("");
    setReplySent(false);
  }

  function showPrevious() {
    clearInterval(timerRef.current);
    setActiveIndex((i) => (i > 0 ? i - 1 : 0));
  }

  function showNext() {
    clearInterval(timerRef.current);
    if (activeIndex < stories.length - 1) {
      setActiveIndex((i) => i + 1);
    } else {
      closeStory();
    }
  }

  async function handleSendReply(e) {
    e?.preventDefault();
    if (!replyText.trim() || !activeStory?.userId) return;

    try {
      const convRes = await api.post("/conversations", {
        userId: activeStory.userId,
      });
      await api.post("/messages", {
        conversationId: convRes.data.id,
        text: `Replied to your story: "${replyText.trim()}"`,
      });
      setReplySent(true);
      setReplyText("");
      setTimeout(() => setReplySent(false), 2500);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSendHeart() {
    if (!activeStory?.userId) return;
    try {
      const convRes = await api.post("/conversations", {
        userId: activeStory.userId,
      });
      await api.post("/messages", {
        conversationId: convRes.data.id,
        text: `Reacted to your story: ❤️`,
      });
      setReplySent(true);
      setTimeout(() => setReplySent(false), 2000);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <>
      {/* ── Builder Highlights Horizontal Tray ── */}
      <div className="x-story-tray">
        {/* Item 0: Add Highlight */}
        <button
          type="button"
          onClick={() => navigate("/story/create")}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            flexShrink: 0,
            width: 68,
          }}
        >
          <div style={{ position: "relative", width: 54, height: 54 }}>
            <img
              src={user?.avatar || "/default-avatar.svg"}
              alt="You"
              onError={(e) => {
                e.currentTarget.src = "/default-avatar.svg";
              }}
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid var(--pl-border)",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: "var(--pl-green)",
                border: "2px solid var(--pl-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              <Plus size={12} strokeWidth={3} />
            </div>
          </div>
          <span className="x-story-name" style={{ color: "var(--pl-text)", fontWeight: 600 }}>
            Add update
          </span>
        </button>

        {/* Existing Highlights from builders */}
        {stories.map((story, index) => (
          <button
            key={story.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="x-story-item"
          >
            <div className="x-story-ring">
              <img
                src={story.user?.avatar || "/default-avatar.svg"}
                alt={story.user?.username}
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.svg";
                }}
              />
            </div>
            <span className="x-story-name">@{story.user?.username}</span>
          </button>
        ))}
      </div>

      {/* ── Fullscreen Fleet Viewer Modal ── */}
      {activeStory && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.96)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={closeStory}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(440px, 100vw)",
              height: "100vh",
              maxHeight: "900px",
              position: "relative",
              display: "flex",
              flexDirection: "column",
              background: "#050505",
              borderRadius: 16,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            {/* Top Bar: Progress Segments & User Info */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 20,
                padding: "12px 14px 20px",
                background:
                  "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)",
              }}
            >
              {/* Progress bars */}
              <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
                {stories.map((s, i) => (
                  <div
                    key={s.id}
                    style={{
                      flex: 1,
                      height: 2.5,
                      borderRadius: 999,
                      background: "rgba(255, 255, 255, 0.3)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        background: "#fff",
                        width:
                          i < activeIndex
                            ? "100%"
                            : i === activeIndex
                            ? `${progress}%`
                            : "0%",
                        transition: i === activeIndex ? "width 50ms linear" : "none",
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Author Info */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <img
                    src={activeStory.user?.avatar || "/default-avatar.svg"}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = "/default-avatar.svg";
                    }}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "1.5px solid #fff",
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      @{activeStory.user?.username}
                      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                        · Story
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={closeStory}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "rgba(0,0,0,0.5)",
                    border: "none",
                    color: "#fff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Media Area with Left/Right Click Nav */}
            <div
              style={{
                flex: 1,
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#000",
                overflow: "hidden",
              }}
            >
              {/* Left half tap -> Previous */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 80,
                  bottom: 100,
                  width: "35%",
                  zIndex: 10,
                  cursor: "pointer",
                }}
                onClick={showPrevious}
              />

              {/* Right half tap -> Next */}
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: 80,
                  bottom: 100,
                  width: "65%",
                  zIndex: 10,
                  cursor: "pointer",
                }}
                onClick={showNext}
              />

              {/* Media Element */}
              {activeStory.mediaType === "video" ? (
                <video
                  src={activeStory.mediaUrl}
                  autoPlay
                  playsInline
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <img
                  src={activeStory.mediaUrl}
                  alt="Story content"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              )}

              {/* Story Caption */}
              {activeStory.caption && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 80,
                    left: 16,
                    right: 16,
                    zIndex: 15,
                    padding: "10px 16px",
                    background: "rgba(0, 0, 0, 0.7)",
                    backdropFilter: "blur(8px)",
                    borderRadius: 14,
                    color: "#ffffff",
                    fontSize: 14,
                    lineHeight: 1.4,
                  }}
                >
                  {activeStory.caption}
                </div>
              )}
            </div>

            {/* Bottom Fleet Direct Reply Bar (Twitter Fleet Style) */}
            <div
              style={{
                padding: "12px 14px",
                borderTop: "1px solid rgba(255,255,255,0.1)",
                background: "#000",
                display: "flex",
                alignItems: "center",
                gap: 10,
                zIndex: 20,
              }}
            >
              <form
                onSubmit={handleSendReply}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: 999,
                  padding: "6px 14px",
                }}
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    replySent
                      ? "Direct Message sent! ✓"
                      : "Send a direct message..."
                  }
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "#fff",
                    fontSize: 14,
                  }}
                />
                {replyText.trim() && (
                  <button
                    type="submit"
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "var(--x-blue)",
                      cursor: "pointer",
                      padding: 2,
                    }}
                  >
                    <Send size={16} />
                  </button>
                )}
              </form>

              <button
                onClick={handleSendHeart}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.1)",
                  border: "none",
                  color: "#ff2d55",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "transform 0.15s",
                }}
                onMouseDown={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
                onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
              >
                <Heart size={20} fill="#ff2d55" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
