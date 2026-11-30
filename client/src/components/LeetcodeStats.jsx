import { useEffect, useState } from "react";
import api from "../services/api";
import LeetcodeHeatmap from "./LeetcodeHeatmap";
import { Flame, Calendar, Trophy, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";

function LeetCodeLogo({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="#FFA116"
      style={{ display: "inline-block", flexShrink: 0 }}
    >
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 4.818 3.662 5.895 5.895 0 0 0 3.343-.79 5.68 5.68 0 0 0 2.175-2.541l3.901-4.17 3.872-4.145A1.37 1.37 0 0 0 22 7.5a1.369 1.369 0 0 0-.412-.973l-7.144-6.089A1.376 1.376 0 0 0 13.483 0zm.006 2.802 5.846 4.98-3.153 3.376-5.845-4.981 3.152-3.375zm-6.95 6.745 5.845 4.981-3.152 3.375a3.17 3.17 0 0 1-1.217 1.417 3.284 3.284 0 0 1-1.865.44 3.31 3.31 0 0 1-2.69-2.043 3.09 3.09 0 0 1-.194-.567 3.085 3.085 0 0 1-.035-1.319c.045-.236.126-.466.24-.68a2.94 2.94 0 0 1 .674-1.176l2.394-2.563zM15.485 18a1.5 1.5 0 0 0-1.5 1.5c0 .828.672 1.5 1.5 1.5h6.015a1.5 1.5 0 1 0 0-3h-6.015z" />
    </svg>
  );
}

export default function LeetcodeStats({ username }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const cleanUser = (username || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?leetcode\.com\/(u\/)?/i, "")
    .replace(/\/.*$/, "")
    .replace(/^@/, "");

  useEffect(() => {
    if (cleanUser) {
      loadStats();
    } else {
      setLoading(false);
    }
  }, [cleanUser]);

  async function loadStats() {
    try {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get(`/leetcode/${cleanUser}`);
        if (res.data) {
          setData(res.data);
          setLoading(false);
          return;
        }
      } catch (backendErr) {
        console.warn("Backend LeetCode fetch failed, trying direct public API:", backendErr.message);
      }

      const fallbackRes = await fetch(
        `https://leetcode-api-faisalshohag.vercel.app/${cleanUser}`
      );
      if (!fallbackRes.ok) throw new Error("Could not fetch LeetCode data");
      const fallbackData = await fallbackRes.json();

      let heatmap = [];
      if (fallbackData.submissionCalendar) {
        heatmap = Object.entries(fallbackData.submissionCalendar).map(
          ([ts, count]) => ({
            date: new Date(Number(ts) * 1000).toISOString().slice(0, 10),
            count: Number(count) || 0,
          })
        );
      }

      setData({
        username: cleanUser,
        ranking: fallbackData.ranking || 0,
        streak: 0,
        totalActiveDays: heatmap.length,
        totalSolved: fallbackData.totalSolved || 0,
        easySolved: fallbackData.easySolved || 0,
        mediumSolved: fallbackData.mediumSolved || 0,
        hardSolved: fallbackData.hardSolved || 0,
        heatmap,
      });
    } catch (err) {
      console.error("Failed to load LeetCode data:", err);
      setError("Unable to load LeetCode activity for this user.");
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
          Syncing LeetCode stats for @{cleanUser}...
        </span>
      </div>
    );
  }

  if (error || !data) {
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
        <p style={{ margin: 0, color: "var(--pl-text-secondary)", fontSize: 13 }}>
          {error || "No LeetCode data found."}
        </p>
        <button onClick={loadStats} className="x-btn-outline" style={{ height: 30, fontSize: 12 }}>
          Retry
        </button>
      </div>
    );
  }

  const {
    totalSolved = 0,
    easySolved = 0,
    mediumSolved = 0,
    hardSolved = 0,
    streak = 0,
    totalActiveDays = 0,
    ranking = 0,
    heatmap = [],
  } = data;

  return (
    <div
      style={{
        position: "relative",
        background: "var(--pl-surface)",
        borderRadius: 12,
        border: "1px solid var(--pl-border)",
        overflow: "hidden",
      }}
    >
      {/* Card Header */}
      <div
        onClick={() => setIsExpanded((prev) => !prev)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          padding: "14px 16px",
          cursor: "pointer",
          userSelect: "none",
          gap: 12,
          background: isExpanded ? "var(--pl-surface-soft)" : "transparent",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "var(--pl-surface-muted)",
              border: "1px solid var(--pl-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <LeetCodeLogo size={20} />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14.5, fontWeight: 700, color: "var(--pl-text)" }}>
                LeetCode
              </span>
              <span
                style={{
                  fontSize: 11.5,
                  padding: "2px 9px",
                  borderRadius: 999,
                  background: "rgba(245, 158, 11, 0.12)",
                  border: "1px solid rgba(245, 158, 11, 0.28)",
                  color: "#d97706",
                  fontWeight: 600,
                }}
              >
                {totalSolved} Solved
              </span>

              {ranking > 0 && (
                <span
                  style={{
                    fontSize: 11.5,
                    padding: "2px 9px",
                    borderRadius: 999,
                    background: "var(--pl-surface-muted)",
                    border: "1px solid var(--pl-border)",
                    color: "var(--pl-text-secondary)",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Trophy size={11} color="#d97706" />
                  #{ranking.toLocaleString()}
                </span>
              )}
            </div>

            <p
              className="pl-mono"
              style={{
                margin: "2px 0 0",
                fontSize: 11.5,
                color: "var(--pl-text-secondary)",
              }}
            >
              @{cleanUser}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <a
            href={`https://leetcode.com/u/${cleanUser}`}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="x-btn-outline"
            style={{ height: 30, padding: "0 10px", fontSize: 12 }}
          >
            <span>View</span>
            <ExternalLink size={12} />
          </a>

          <div
            style={{
              height: 30,
              padding: "0 10px",
              background: isExpanded ? "var(--pl-green-soft)" : "var(--pl-surface-muted)",
              border: `1px solid ${isExpanded ? "var(--pl-green-border)" : "var(--pl-border)"}`,
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              color: isExpanded ? "var(--pl-green-text)" : "var(--pl-text)",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <span>{isExpanded ? "Hide" : "Stats"}</span>
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
        </div>
      </div>

      {/* Expanded Stats */}
      {isExpanded && (
        <div
          style={{
            padding: "16px",
            borderTop: "1px solid var(--pl-border)",
            background: "var(--pl-surface)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(95px, 1fr))",
              gap: 8,
            }}
          >
            {[
              { label: "Total", value: totalSolved, color: "var(--pl-text)" },
              { label: "Easy", value: easySolved, color: "#16a34a" },
              { label: "Medium", value: mediumSolved, color: "#d97706" },
              { label: "Hard", value: hardSolved, color: "#dc2626" },
              { label: "Streak", value: `${streak}d`, color: "var(--pl-text)", icon: Flame },
              { label: "Active Days", value: totalActiveDays, color: "var(--pl-text)", icon: Calendar },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  style={{
                    background: "var(--pl-surface-soft)",
                    border: "1px solid var(--pl-border)",
                    borderRadius: 10,
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 10.5,
                      color: "var(--pl-text-secondary)",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {Icon && <Icon size={11} />}
                    {stat.label}
                  </div>
                  <div
                    className="pl-mono"
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: stat.color,
                      marginTop: 2,
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "var(--pl-text-secondary)",
                marginBottom: 8,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>Submission Calendar</span>
              <span
                style={{
                  fontSize: 10.5,
                  padding: "1px 7px",
                  borderRadius: 999,
                  background: "var(--pl-surface-muted)",
                  border: "1px solid var(--pl-border)",
                  color: "var(--pl-text-secondary)",
                }}
              >
                {heatmap.length} active days
              </span>
            </div>
            <LeetcodeHeatmap data={heatmap} username={cleanUser} />
          </div>
        </div>
      )}
    </div>
  );
}
