import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import LikeButton from "./LikeButton";
import CommentSection from "./CommentSection";
import {
  Share2,
  Bookmark,
  MoreHorizontal,
  Check,
  GitBranch,
  ExternalLink,
} from "lucide-react";

export default function ProjectCard({ project }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  async function handleDelete(e) {
    e.stopPropagation();
    const ok = window.confirm("Delete this launch?");
    if (!ok) return;
    try {
      await api.delete(`/projects/${project.id}`);
      window.location.reload();
    } catch {
      alert("Delete failed");
    }
  }

  function handleShare() {
    setShared(true);
    navigator.clipboard?.writeText(
      `${window.location.origin}/projects/${project.id}`
    );
    setTimeout(() => setShared(false), 2000);
  }

  function formatTimeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const date = new Date(dateStr);
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    return `${months[date.getMonth()]} ${date.getDate()}`;
  }

  return (
    <article
      className="x-tweet"
      style={{ position: "relative" }}
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      {/* Avatar */}
      <img
        src={project.author?.avatar || "/default-avatar.svg"}
        alt=""
        className="x-tweet-avatar"
        onError={(e) => {
          e.currentTarget.src = "/default-avatar.svg";
        }}
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/profile/${project.author?.username}`);
        }}
      />

      {/* Body */}
      <div className="x-tweet-body">
        {/* Header */}
        <div className="x-tweet-header">
          <span
            className="x-tweet-name"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/profile/${project.author?.username}`);
            }}
            style={{ cursor: "pointer" }}
          >
            {project.author?.fullName || project.author?.username}
          </span>
          <span className="pl-verified-badge" title="Verified Builder">
            <Check size={10} strokeWidth={3} />
          </span>
          <span className="x-tweet-handle">
            @{project.author?.username}
          </span>
          <span className="x-tweet-dot">·</span>
          <span className="x-tweet-time">
            {formatTimeAgo(project.createdAt)}
          </span>
        </div>

        {/* Title */}
        {project.title && (
          <div className="pl-card-title">{project.title}</div>
        )}

        {/* Description */}
        {project.description && (
          <div
            className="x-tweet-text"
            style={{
              marginBottom:
                project.mediaUrl || project.githubUrl || project.demoUrl
                  ? 12
                  : 6,
            }}
          >
            {project.description}
          </div>
        )}

        {/* Proof-of-Work Links (Repo / Live Demo) */}
        {(project.githubUrl || project.demoUrl) && (
          <div
            className="pl-card-links"
            onClick={(e) => e.stopPropagation()}
          >
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="pl-link-chip"
              >
                <GitBranch size={13} />
                <span>Source Repo</span>
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="pl-link-chip"
              >
                <ExternalLink size={13} />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        )}

        {/* Media */}
        {project.mediaType === "image" && project.mediaUrl && (
          <div className="x-tweet-media">
            <img src={project.mediaUrl} alt={project.title || "project"} />
          </div>
        )}

        {project.mediaType === "video" && project.mediaUrl && (
          <div className="x-tweet-media">
            <video
              controls
              src={project.mediaUrl}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}

        {/* Peerlist Action Bar */}
        <div className="x-tweet-actions">
          <div className="pl-action-group">
            {/* Peerlist Green Upvote */}
            <LikeButton
              projectId={project.id}
              initialLikes={project._count?.likes || 0}
              initialLiked={project.liked}
            />

            {/* Comment */}
            <CommentSection
              projectId={project.id}
              count={project._count?.comments || 0}
            />
          </div>

          {/* Bookmark & Share */}
          <div className="pl-action-group">
            <button
              className="x-tweet-action"
              onClick={(e) => {
                e.stopPropagation();
                setBookmarked(!bookmarked);
              }}
              title={bookmarked ? "Saved" : "Save"}
              style={{
                color: bookmarked ? "var(--pl-green-text)" : undefined,
                background: bookmarked ? "var(--pl-green-soft)" : undefined,
              }}
            >
              <Bookmark
                size={16}
                fill={bookmarked ? "currentColor" : "none"}
              />
            </button>
            <button
              className="x-tweet-action share"
              onClick={(e) => {
                e.stopPropagation();
                handleShare();
              }}
              title="Copy link"
            >
              {shared ? (
                <Check size={15} color="var(--pl-green-text)" />
              ) : (
                <Share2 size={16} />
              )}
              {shared && (
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--pl-green-text)",
                    fontWeight: 600,
                  }}
                >
                  Copied
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Author menu */}
      {user?.id === project.authorId && (
        <div style={{ position: "absolute", top: 14, right: 16 }}>
          <button
            className="x-tweet-more"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
          >
            <MoreHorizontal size={17} />
          </button>

          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "absolute",
                top: "100%",
                right: 0,
                background: "var(--pl-elevated)",
                border: "1px solid var(--pl-border)",
                borderRadius: 10,
                overflow: "hidden",
                minWidth: 150,
                boxShadow: "var(--pl-shadow-md)",
                zIndex: 100,
                animation: "x-slide-up 0.15s ease",
              }}
            >
              <button
                onClick={() => navigate(`/projects/edit/${project.id}`)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  color: "var(--pl-text)",
                  fontSize: 13.5,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--pl-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                Edit launch
              </button>
              <button
                onClick={handleDelete}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  borderTop: "1px solid var(--pl-border)",
                  textAlign: "left",
                  color: "var(--pl-red)",
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(220,38,38,0.08)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                Delete
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
