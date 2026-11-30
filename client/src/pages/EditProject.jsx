import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, GitBranch, Globe } from "lucide-react";
import api from "../services/api";
import AppLayout from "../layout/AppLayout";

export default function EditProject() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    githubUrl: "",
    demoUrl: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProject();
  }, []);

  async function loadProject() {
    try {
      const res = await api.get(`/projects/${id}`);
      setForm({
        title: res.data.title || "",
        description: res.data.description || "",
        githubUrl: res.data.githubUrl || "",
        demoUrl: res.data.demoUrl || "",
      });
    } catch {
      alert("Cannot load project");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      await api.put(`/projects/${id}`, form);
      navigate(`/projects/${id}`);
    } catch {
      alert("Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="x-page-title">
        <button className="x-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ flex: 1, margin: 0 }}>Edit Launch</h1>
        <button
          className="x-btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{ height: 34 }}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: 20 }}>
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
              Project Title
            </label>
            <input
              className="x-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Project title"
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
              Description
            </label>
            <textarea
              className="x-input"
              style={{ minHeight: 130, resize: "vertical" }}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what you built..."
            />
          </div>

          <div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 600,
                color: "var(--pl-text-secondary)",
                marginBottom: 6,
              }}
            >
              <GitBranch size={13} />
              GitHub Repo URL
            </label>
            <input
              className="x-input"
              placeholder="https://github.com/..."
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
          </div>

          <div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12.5,
                fontWeight: 600,
                color: "var(--pl-text-secondary)",
                marginBottom: 6,
              }}
            >
              <Globe size={13} />
              Live Demo URL
            </label>
            <input
              className="x-input"
              placeholder="https://..."
              value={form.demoUrl}
              onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="x-btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </AppLayout>
  );
}
