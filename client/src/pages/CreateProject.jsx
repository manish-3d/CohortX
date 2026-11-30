import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Image, Film, X, Globe, GitBranch, Rocket } from "lucide-react";
import AppLayout from "../layout/AppLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function CreateProject() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: "",
    description: "",
    githubUrl: "",
    demoUrl: "",
  });

  const [media, setMedia] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleMedia(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMedia(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeMedia() {
    setMedia(null);
    setPreview("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      setLoading(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (media) fd.append("media", media);
      await api.post("/projects", fd);
      navigate("/feed");
    } catch {
      alert("Create failed");
    } finally {
      setLoading(false);
    }
  }

  const canPost = form.title.trim() || form.description.trim();

  return (
    <AppLayout>
      {/* Header */}
      <div className="x-page-title">
        <button className="x-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0 }}>Launch a Project</h1>
        </div>
        <button
          className="x-btn-primary"
          onClick={handleSubmit}
          disabled={loading || !canPost}
          style={{ height: 34 }}
        >
          <Rocket size={14} />
          {loading ? "Publishing..." : "Publish Launch"}
        </button>
      </div>

      {/* Compose Card */}
      <div style={{ padding: "20px" }}>
        <div
          style={{
            background: "var(--pl-surface)",
            border: "1px solid var(--pl-border)",
            borderRadius: 14,
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img
              src={user?.avatar || "/default-avatar.svg"}
              alt=""
              className="x-compose-avatar"
              onError={(e) => {
                e.currentTarget.src = "/default-avatar.svg";
              }}
            />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--pl-text)" }}>
                {user?.fullName || user?.username}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--pl-text-secondary)" }}>
                Launching to Scroll &amp; Launchpad
              </div>
            </div>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12.5,
                fontWeight: 600,
                color: "var(--pl-text-secondary)",
                marginBottom: 6,
              }}
            >
              Project / Post Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. CohortX — Proof-of-work network for engineers"
              className="x-input"
              style={{ fontWeight: 600 }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12.5,
                fontWeight: 600,
                color: "var(--pl-text-secondary)",
                marginBottom: 6,
              }}
            >
              What did you build?
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Share the story, stack, architecture, or milestones behind this build..."
              className="x-input"
              style={{
                resize: "vertical",
                minHeight: 130,
                lineHeight: 1.55,
              }}
            />
          </div>

          {/* Media Preview */}
          {preview && (
            <div
              style={{
                position: "relative",
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid var(--pl-border)",
              }}
            >
              {media?.type?.startsWith("video") ? (
                <video
                  src={preview}
                  controls
                  style={{ width: "100%", display: "block", maxHeight: 380 }}
                />
              ) : (
                <img
                  src={preview}
                  alt="preview"
                  style={{
                    width: "100%",
                    display: "block",
                    maxHeight: 380,
                    objectFit: "cover",
                  }}
                />
              )}
              <button
                onClick={removeMedia}
                type="button"
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  width: 32,
                  height: 32,
                  borderRadius: "8px",
                  border: "none",
                  background: "rgba(13, 15, 18, 0.78)",
                  color: "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Proof of Work URLs */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--pl-text-secondary)",
                  marginBottom: 6,
                }}
              >
                <GitBranch size={13} />
                GitHub Repo
              </label>
              <input
                name="githubUrl"
                value={form.githubUrl}
                onChange={handleChange}
                placeholder="https://github.com/..."
                className="x-input"
                style={{ fontSize: 13.5 }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--pl-text-secondary)",
                  marginBottom: 6,
                }}
              >
                <Globe size={13} />
                Live Demo URL
              </label>
              <input
                name="demoUrl"
                value={form.demoUrl}
                onChange={handleChange}
                placeholder="https://your-demo.com"
                className="x-input"
                style={{ fontSize: 13.5 }}
              />
            </div>
          </div>

          {/* Action bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid var(--pl-border)",
              paddingTop: 14,
            }}
          >
            <div style={{ display: "flex", gap: 6 }}>
              <label className="x-btn-outline" style={{ height: 34, padding: "0 12px", fontSize: 13 }}>
                <Image size={15} />
                <span>Screenshot</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMedia}
                  style={{ display: "none" }}
                />
              </label>
              <label className="x-btn-outline" style={{ height: 34, padding: "0 12px", fontSize: 13 }}>
                <Film size={15} />
                <span>Demo Video</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleMedia}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            <button
              className="x-btn-primary"
              onClick={handleSubmit}
              disabled={loading || !canPost}
              style={{ height: 36 }}
            >
              {loading ? "Publishing..." : "Publish Launch"}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
