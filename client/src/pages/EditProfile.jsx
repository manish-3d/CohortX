import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import AppLayout from "../layout/AppLayout";
import api from "../services/api";

export default function EditProfile() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    bio: "",
    githubUsername: "",
    leetcodeUsername: "",
    linkedinUrl: "",
    xUrl: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const res = await api.get("/auth/me");
      setCurrentUser(res.data);
      setForm({
        bio: res.data.bio || "",
        githubUsername: res.data.githubUsername || "",
        leetcodeUsername: res.data.leetcodeUsername || "",
        linkedinUrl: res.data.linkedinUrl || "",
        xUrl: res.data.xUrl || "",
      });
    } catch {
      alert("Failed to load profile");
    }
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      await api.put("/users/profile/edit", form);
      const profileUsername = currentUser?.username || form.githubUsername || "";
      navigate(`/profile/${profileUsername}`);
    } catch {
      alert("Update failed");
    } finally {
      setLoading(false);
    }
  }

  const labelStyle = {
    display: "block",
    fontSize: 12.5,
    fontWeight: 600,
    color: "var(--pl-text-secondary)",
    marginBottom: 6,
  };

  return (
    <AppLayout>
      {/* Header */}
      <div className="x-page-title">
        <button className="x-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ flex: 1, margin: 0 }}>Profile Settings</h1>
        <button
          className="x-btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{ height: 34, fontSize: 13 }}
        >
          <Save size={14} />
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* About Card */}
        <div
          style={{
            background: "var(--pl-surface)",
            border: "1px solid var(--pl-border)",
            borderRadius: 14,
            padding: 18,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--pl-text)", marginBottom: 12 }}>
            About You
          </div>
          <label style={labelStyle}>Builder Bio &amp; Headline</label>
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            placeholder="Full-stack engineer building developer tools..."
            className="x-input"
            style={{ minHeight: 100, resize: "vertical" }}
          />
        </div>

        {/* Proof of Work Integrations */}
        <div
          style={{
            background: "var(--pl-surface)",
            border: "1px solid var(--pl-border)",
            borderRadius: 14,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--pl-text)" }}>
              Proof-of-Work Integrations
            </div>
            <div style={{ fontSize: 12.5, color: "var(--pl-text-secondary)", marginTop: 2 }}>
              Connect your handles to auto-sync contribution heatmaps on your profile.
            </div>
          </div>

          <div>
            <label style={labelStyle}>GitHub Username</label>
            <input
              name="githubUsername"
              value={form.githubUsername}
              onChange={handleChange}
              placeholder="e.g. torvalds"
              className="x-input"
            />
          </div>

          <div>
            <label style={labelStyle}>LeetCode Username</label>
            <input
              name="leetcodeUsername"
              value={form.leetcodeUsername}
              onChange={handleChange}
              placeholder="e.g. your-leetcode-handle"
              className="x-input"
            />
          </div>
        </div>

        {/* Social Links */}
        <div
          style={{
            background: "var(--pl-surface)",
            border: "1px solid var(--pl-border)",
            borderRadius: 14,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--pl-text)" }}>
            Social Profiles
          </div>

          <div>
            <label style={labelStyle}>LinkedIn URL</label>
            <input
              name="linkedinUrl"
              value={form.linkedinUrl}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/..."
              className="x-input"
            />
          </div>

          <div>
            <label style={labelStyle}>X (Twitter) URL</label>
            <input
              name="xUrl"
              value={form.xUrl}
              onChange={handleChange}
              placeholder="https://x.com/..."
              className="x-input"
            />
          </div>
        </div>
      </form>
    </AppLayout>
  );
}
