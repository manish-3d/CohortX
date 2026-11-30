import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp, UserPlus, MessageSquare, Repeat2, Sparkles } from "lucide-react";
import api from "../services/api";
import AppLayout from "../layout/AppLayout";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const res = await api.get("/notifications");
      setNotifications(
        Array.isArray(res.data) ? res.data : res.data.notifications || []
      );
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  async function markRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {}
  }

  function handleClick(item) {
    markRead(item.id);
    if (item.link) navigate(item.link);
  }

  function openActorProfile(item, e) {
    e.stopPropagation();
    const actor = item.actor || item.user;
    if (actor?.username) {
      markRead(item.id);
      navigate(`/profile/${actor.username}`);
    }
  }

  function getIcon(type) {
    const boxStyle = {
      width: 34,
      height: 34,
      borderRadius: 9,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--pl-green-soft)",
      border: "1px solid var(--pl-green-border)",
      color: "var(--pl-green-text)",
    };

    switch (type) {
      case "like":
        return (
          <div style={boxStyle}>
            <ArrowUp size={17} strokeWidth={2.5} />
          </div>
        );
      case "follow":
        return (
          <div style={boxStyle}>
            <UserPlus size={17} />
          </div>
        );
      case "comment":
        return (
          <div style={boxStyle}>
            <MessageSquare size={17} />
          </div>
        );
      case "retweet":
        return (
          <div style={boxStyle}>
            <Repeat2 size={17} />
          </div>
        );
      default:
        return (
          <div style={boxStyle}>
            <Sparkles size={17} />
          </div>
        );
    }
  }

  function formatTimeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  }

  return (
    <AppLayout>
      {/* Header */}
      <div className="x-main-header">
        <div className="pl-header-top">
          <div>
            <h1 className="pl-header-title">
              Activity &amp;{" "}
              <span
                className="pl-serif-italic"
                style={{ color: "var(--pl-green-text)", fontSize: 24 }}
              >
                Updates
              </span>
            </h1>
            <div className="pl-header-subtitle">
              Upvotes, comments, and new followers on your launches
            </div>
          </div>
        </div>
        <div className="x-tabs">
          <button
            className={`x-tab${activeTab === "all" ? " active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            All
          </button>
          <button
            className={`x-tab${activeTab === "verified" ? " active" : ""}`}
            onClick={() => setActiveTab("verified")}
          >
            Upvotes
          </button>
          <button
            className={`x-tab${activeTab === "mentions" ? " active" : ""}`}
            onClick={() => setActiveTab("mentions")}
          >
            Mentions
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="x-spinner">
          <div className="x-spinner-circle" />
        </div>
      ) : notifications.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 20px" }}>
          <h2 className="pl-serif" style={{ fontSize: 30, color: "var(--pl-text)", marginBottom: 8 }}>
            All caught up
          </h2>
          <p style={{ fontSize: 14, color: "var(--pl-text-secondary)", maxWidth: 360, margin: "0 auto", lineHeight: 1.5 }}>
            When builders upvote your launches, leave feedback, or follow your profile, you’ll see it here.
          </p>
        </div>
      ) : (
        notifications.map((item) => {
          const actor = item.actor || item.user;
          return (
            <div
              key={item.id}
              className={`x-notif-item${!item.isRead ? " unread" : ""}`}
              onClick={() => handleClick(item)}
            >
              <div style={{ paddingTop: 2, flexShrink: 0 }}>
                {getIcon(item.type)}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <button
                    type="button"
                    onClick={(e) => openActorProfile(item, e)}
                    disabled={!actor?.username}
                    style={{
                      border: "none",
                      background: "transparent",
                      padding: 0,
                      cursor: actor?.username ? "pointer" : "default",
                    }}
                  >
                    <img
                      src={actor?.avatar || "/default-avatar.svg"}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = "/default-avatar.svg";
                      }}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "1px solid var(--pl-border)",
                      }}
                    />
                  </button>
                  <span style={{ fontSize: 12.5, color: "var(--pl-text-secondary)" }}>
                    {formatTimeAgo(item.createdAt)}
                  </span>
                </div>

                <div style={{ fontSize: 14, color: "var(--pl-text)", lineHeight: 1.45 }}>
                  <span style={{ fontWeight: 600 }}>@{actor?.username || "builder"}</span>{" "}
                  {item.message}
                </div>
              </div>

              {!item.isRead && <div className="x-notif-dot" />}
            </div>
          );
        })
      )}
    </AppLayout>
  );
}
