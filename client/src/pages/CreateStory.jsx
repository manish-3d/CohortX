import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Image as ImageIcon,
  Film,
  X,
  Sparkles,
  Upload,
} from "lucide-react";
import AppLayout from "../layout/AppLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function CreateStory() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [media, setMedia] = useState(null);
  const [preview, setPreview] = useState("");
  const [mediaType, setMediaType] = useState("image"); // 'image' | 'video'
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);

  function handleMediaSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setMedia(file);
    setPreview(URL.createObjectURL(file));
    if (file.type.startsWith("video")) {
      setMediaType("video");
    } else {
      setMediaType("image");
    }
  }

  function removeMedia() {
    setMedia(null);
    setPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e?.preventDefault();
    if (!media) {
      alert("Please choose a photo or video for your story.");
      return;
    }

    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("media", media);
      fd.append("caption", caption);

      await api.post("/stories", fd);
      navigate("/feed");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post story");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* Sticky Header */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: "var(--x-header-bg)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid var(--x-border, #2f3336)",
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
            <h1 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
              New Builder Highlight
            </h1>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || !media}
            className="x-btn-primary"
          >
            {loading ? "Sharing..." : "Share Highlight"}
          </button>
        </header>

        {/* Studio Body */}
        <div
          style={{
            maxWidth: 880,
            width: "100%",
            margin: "0 auto",
            padding: "24px 16px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 28,
            alignItems: "start",
          }}
        >
          {/* Phone Frame 9:16 Preview */}
          <div
            style={{
              width: "100%",
              maxWidth: 340,
              margin: "0 auto",
              aspectRatio: "9/16",
              borderRadius: 24,
              border: "2px solid var(--x-border, #2f3336)",
              background: "#000",
              overflow: "hidden",
              position: "relative",
              boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Top Mock Header */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                padding: "14px 16px",
                background: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
                zIndex: 10,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <img
                src={user?.avatar || "/default-avatar.svg"}
                alt=""
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.svg";
                }}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1.5px solid #fff",
                }}
              />
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>
                @{user?.username || "you"}
                <span style={{ opacity: 0.7, fontWeight: 400, marginLeft: 6 }}>
                  · Just now
                </span>
              </div>
            </div>

            {/* Content Preview */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#0a0a0a",
              }}
            >
              {preview ? (
                mediaType === "video" ? (
                  <video
                    src={preview}
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <img
                    src={preview}
                    alt="Preview"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                )
              ) : (
                <div
                  style={{
                    textAlign: "center",
                    color: "var(--x-text-secondary)",
                    padding: 24,
                  }}
                >
                  <Sparkles size={36} color="var(--x-blue)" style={{ margin: "0 auto 12px" }} />
                  <div style={{ fontWeight: 700, color: "var(--x-text)" }}>
                    Fleet Preview
                  </div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    Select a photo or video on the right to see it live
                  </div>
                </div>
              )}
            </div>

            {/* Caption Overlay Preview */}
            {caption.trim() && (
              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  left: 14,
                  right: 14,
                  padding: "8px 14px",
                  borderRadius: 12,
                  background: "rgba(0,0,0,0.7)",
                  backdropFilter: "blur(6px)",
                  color: "#fff",
                  fontSize: 13,
                  lineHeight: 1.3,
                  zIndex: 10,
                }}
              >
                {caption}
              </div>
            )}
          </div>

          {/* Controls & Inputs */}
          <div
            style={{
              background: "var(--x-surface)",
              border: "1px solid var(--x-border)",
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: "0 0 16px" }}>
              Upload Media
            </h2>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*,video/*"
              style={{ display: "none" }}
              onChange={handleMediaSelect}
            />

            {!media ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: "2px dashed var(--x-border)",
                  borderRadius: 14,
                  padding: "36px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "border-color 0.2s, background 0.2s",
                  marginBottom: 20,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--x-blue)";
                  e.currentTarget.style.background = "var(--x-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--x-border)";
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <Upload
                  size={32}
                  color="var(--x-blue)"
                  style={{ margin: "0 auto 10px" }}
                />
                <div style={{ fontWeight: 700, color: "var(--x-text)", fontSize: 15 }}>
                  Choose Photo or Video
                </div>
                <div style={{ fontSize: 13, color: "var(--x-text-secondary)", marginTop: 4 }}>
                  PNG, JPG, MP4 or WebM up to 50MB
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  background: "var(--x-bg)",
                  border: "1px solid var(--x-border)",
                  borderRadius: 12,
                  marginBottom: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {mediaType === "video" ? <Film size={20} /> : <ImageIcon size={20} />}
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      maxWidth: 200,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {media.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={removeMedia}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--x-red)",
                    cursor: "pointer",
                    padding: 4,
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            )}

            {/* Caption Input */}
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
                Caption
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="What's happening? Add your commentary..."
                rows={4}
                maxLength={280}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  background: "var(--x-bg)",
                  border: "1px solid var(--x-border)",
                  borderRadius: 12,
                  color: "var(--x-text)",
                  fontSize: 15,
                  outline: "none",
                  resize: "none",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--x-blue)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--x-border)")}
              />
              <div
                style={{
                  textAlign: "right",
                  fontSize: 12,
                  color: "var(--x-text-secondary)",
                  marginTop: 4,
                }}
              >
                {caption.length} / 280
              </div>
            </div>

            {/* Info notice */}
            <div
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "var(--x-blue-dim)",
                border: "1px solid var(--x-blue-strong)",
                fontSize: 13,
                color: "var(--x-text)",
                lineHeight: 1.4,
              }}
            >
              💡 Fleets disappear after 24 hours. Your followers can view and tap to send a direct message reply straight to your inbox.
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
