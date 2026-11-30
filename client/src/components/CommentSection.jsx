import { useEffect, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import api from "../services/api";

export default function CommentSection({ projectId, count = 0 }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) loadComments();
  }, [open]);

  async function loadComments() {
    try {
      const res = await api.get(`/projects/${projectId}/comments`);
      setComments(res.data);
    } catch {
      console.log("Comments failed");
    }
  }

  async function addComment() {
    if (!content.trim()) return;
    try {
      const res = await api.post(`/projects/${projectId}/comments`, { content });
      setComments([...comments, res.data]);
      setContent("");
    } catch {
      console.log("Failed");
    }
  }

  return (
    <>
      <button
        className="x-tweet-action comment"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        title="Discuss"
      >
        <span className="x-tweet-action-icon">
          <MessageSquare size={16} />
        </span>
        <span>{count > 0 ? count : "Comment"}</span>
      </button>

      {open && (
        <div
          className="x-modal-overlay"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
        >
          <div
            className="x-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 560 }}
          >
            {/* Header */}
            <div className="x-modal-header">
              <button className="x-modal-close" onClick={() => setOpen(false)}>
                <X size={18} />
              </button>
              <span className="x-modal-title">Discussion</span>
            </div>

            {/* Comments list */}
            <div style={{ maxHeight: "58vh", overflowY: "auto" }}>
              {comments.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "44px 20px",
                    color: "var(--pl-text-secondary)",
                    fontSize: 14,
                  }}
                >
                  No feedback yet. Share your thoughts with the builder.
                </div>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    style={{
                      display: "flex",
                      gap: 12,
                      padding: "14px 18px",
                      borderBottom: "1px solid var(--pl-border)",
                    }}
                  >
                    <img
                      src={comment.user?.avatar || "/default-avatar.svg"}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.src = "/default-avatar.svg";
                      }}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        objectFit: "cover",
                        flexShrink: 0,
                        border: "1px solid var(--pl-border)",
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span
                          style={{
                            fontWeight: 600,
                            fontSize: 14,
                            color: "var(--pl-text)",
                          }}
                        >
                          {comment.user?.fullName || comment.user?.username}
                        </span>
                        <span style={{ fontSize: 12.5, color: "var(--pl-text-secondary)" }}>
                          @{comment.user?.username}
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: 14,
                          color: "var(--pl-text)",
                          lineHeight: 1.55,
                          marginTop: 4,
                          marginBottom: 0,
                        }}
                      >
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Compose reply */}
            <div
              style={{
                display: "flex",
                gap: 10,
                padding: "12px 16px",
                borderTop: "1px solid var(--pl-border)",
                alignItems: "center",
                background: "var(--pl-surface-soft)",
              }}
            >
              <input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write constructive feedback..."
                onKeyDown={(e) => e.key === "Enter" && addComment()}
                className="x-input"
                style={{ flex: 1, padding: "8px 12px", fontSize: 14 }}
              />
              <button
                className="x-btn-primary"
                onClick={addComment}
                disabled={!content.trim()}
                style={{ height: 36, padding: "0 16px" }}
              >
                Reply
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
