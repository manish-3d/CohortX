import { useEffect, useRef, useState } from "react";
import { Send, Users, MessageSquare } from "lucide-react";

const QUICK_REACTIONS = ["🚀 Ship", "🔥 Fire", "▲ Upvote", "LGTM"];

export default function LiveStreamChat({
  messages = [],
  onSendMessage,
  viewerCount = 1,
  title = "Live Developer Chat",
}) {
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function handleSubmit(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage?.(text);
    setDraft("");
  }

  return (
    <aside
      style={{
        background: "var(--pl-surface, #ffffff)",
        border: "1px solid var(--pl-border, #e5e7eb)",
        borderRadius: 14,
        display: "flex",
        flexDirection: "column",
        height: 540,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid var(--pl-border, #e5e7eb)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "var(--pl-surface-soft, #f9fafb)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <MessageSquare size={15} color="#00aa45" />
          <span style={{ fontWeight: 700, fontSize: 13.5, color: "var(--pl-text)" }}>
            {title}
          </span>
        </div>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11.5,
            fontWeight: 600,
            color: "#008a37",
            background: "rgba(0, 170, 69, 0.09)",
            border: "1px solid rgba(0, 170, 69, 0.25)",
            padding: "3px 9px",
            borderRadius: 999,
          }}
        >
          <Users size={11} />
          {viewerCount}
        </span>
      </div>

      {/* Message Feed */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "12px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {messages.length === 0 ? (
          <div
            style={{
              margin: "auto",
              textAlign: "center",
              color: "var(--pl-text-secondary)",
              fontSize: 12.5,
              padding: 16,
            }}
          >
            Welcome to live developer chat! Say hi or drop feedback below.
          </div>
        ) : (
          messages.map((m, idx) => (
            <div
              key={m.id || idx}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 8,
                fontSize: 13,
                lineHeight: 1.45,
              }}
            >
              <img
                src={m.avatar || "/default-avatar.svg"}
                alt=""
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  objectFit: "cover",
                  flexShrink: 0,
                  marginTop: 2,
                }}
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.svg";
                }}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 700, fontSize: 12.5, color: "var(--pl-text)" }}>
                    @{m.username || "builder"}
                  </span>
                  {m.role === "host" && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        background: "#00aa45",
                        color: "#fff",
                        padding: "1px 6px",
                        borderRadius: 4,
                      }}
                    >
                      HOST
                    </span>
                  )}
                  {m.role === "speaker" && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        background: "rgba(0, 170, 69, 0.12)",
                        color: "#008a37",
                        border: "1px solid rgba(0, 170, 69, 0.3)",
                        padding: "1px 6px",
                        borderRadius: 4,
                      }}
                    >
                      ON MIC
                    </span>
                  )}
                </div>
                <div style={{ color: "var(--pl-text-secondary)", wordBreak: "break-word" }}>
                  {m.text}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Developer Reactions */}
      <div
        style={{
          padding: "8px 12px 4px",
          borderTop: "1px solid var(--pl-border, #e5e7eb)",
          display: "flex",
          gap: 6,
          overflowX: "auto",
        }}
      >
        {QUICK_REACTIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onSendMessage?.(chip)}
            style={{
              border: "1px solid var(--pl-border, #e5e7eb)",
              background: "var(--pl-surface-soft, #f9fafb)",
              color: "var(--pl-text)",
              borderRadius: 999,
              padding: "3px 10px",
              fontSize: 11,
              fontWeight: 600,
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: "8px 12px 12px",
          display: "flex",
          gap: 8,
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Chat with builders..."
          style={{
            flex: 1,
            border: "1px solid var(--pl-border, #e5e7eb)",
            background: "var(--pl-surface-soft, #f9fafb)",
            color: "var(--pl-text)",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: 13,
            outline: "none",
          }}
        />
        <button
          type="submit"
          aria-label="Send chat message"
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "none",
            background: "#00aa45",
            color: "#ffffff",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <Send size={15} />
        </button>
      </form>
    </aside>
  );
}
