import { useEffect, useState } from "react";
import api from "../services/api";
import GithubHeatmap from "./GithubHeatmap";

export default function GithubStats({ username }) {
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cleanUser = (username || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\/.*$/, "")
    .replace(/^@/, "");

  useEffect(() => {
    if (cleanUser) {
      loadHeatmap();
    } else {
      setLoading(false);
    }
  }, [cleanUser]);

  async function loadHeatmap() {
    try {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get(`/github/${cleanUser}`);
        if (Array.isArray(res.data?.heatmap) && res.data.heatmap.length > 0) {
          setHeatmap(res.data.heatmap);
          setLoading(false);
          return;
        }
      } catch (backendErr) {
        console.warn("Backend GitHub fetch failed, attempting direct fallback:", backendErr.message);
      }

      const fallbackRes = await fetch(
        `https://github-contributions-api.jogruber.de/v4/${cleanUser}`
      );
      if (!fallbackRes.ok) throw new Error("Could not fetch GitHub activity");
      const fallbackData = await fallbackRes.json();

      const normalizedDays = (fallbackData.contributions || []).map((day) => ({
        date: day.date,
        count: Number(day.count) || 0,
        level: Number(day.level) || 0,
      }));

      setHeatmap(normalizedDays);
    } catch (err) {
      console.error("Failed to load GitHub activity:", err);
      setError("Unable to load GitHub activity for this user.");
    } finally {
      setLoading(false);
    }
  }

  if (!cleanUser) return null;

  if (loading) {
    return (
      <div
        style={{
          background: "var(--pl-surface)",
          borderRadius: 12,
          padding: "16px 18px",
          border: "1px solid var(--pl-border)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div className="x-spinner-circle" style={{ width: 18, height: 18, borderWidth: 2 }} />
        <span style={{ fontSize: 13, color: "var(--pl-text-secondary)", fontWeight: 500 }}>
          Syncing GitHub contributions for @{cleanUser}...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          background: "var(--pl-surface)",
          borderRadius: 12,
          padding: "14px 18px",
          border: "1px solid var(--pl-border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <p style={{ margin: 0, color: "var(--pl-red)", fontSize: 13 }}>{error}</p>
        <button onClick={loadHeatmap} className="x-btn-outline" style={{ height: 30, fontSize: 12 }}>
          Retry
        </button>
      </div>
    );
  }

  return <GithubHeatmap data={heatmap} username={cleanUser} />;
}
