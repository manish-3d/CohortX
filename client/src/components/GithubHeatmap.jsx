import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

export default function GithubHeatmap({ data = [], username = "" }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);

  const contributionsMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(data)) {
      data.forEach((item) => {
        if (item?.date) {
          map.set(item.date, Number(item.count) || 0);
        }
      });
    }
    return map;
  }, [data]);

  const { weeks, monthLabels, totalContributions, maxCount } = useMemo(() => {
    const today = new Date();
    const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 364);
    const dayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - dayOfWeek);

    const calculatedWeeks = [];
    let currentWeek = [];
    const months = [];
    let lastMonth = -1;
    let total = 0;
    let max = 0;

    const cursor = new Date(startDate);
    let weekIndex = 0;

    while (cursor <= endDate || currentWeek.length > 0) {
      const dateStr = cursor.toISOString().slice(0, 10);
      const count = contributionsMap.get(dateStr) || 0;
      total += count;
      if (count > max) max = count;

      const month = cursor.getMonth();
      if (month !== lastMonth && currentWeek.length === 0) {
        months.push({
          weekIndex,
          name: cursor.toLocaleString("default", { month: "short" }),
        });
        lastMonth = month;
      }

      currentWeek.push({
        date: dateStr,
        count,
        inFuture: cursor > endDate,
      });

      if (currentWeek.length === 7) {
        calculatedWeeks.push(currentWeek);
        currentWeek = [];
        weekIndex++;
      }

      cursor.setDate(cursor.getDate() + 1);
      if (cursor > endDate && currentWeek.length === 0) break;
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push({ date: "", count: 0, inFuture: true });
      }
      calculatedWeeks.push(currentWeek);
    }

    return {
      weeks: calculatedWeeks,
      monthLabels: months,
      totalContributions: total,
      maxCount: max,
    };
  }, [contributionsMap]);

  function getPeerlistGreenColor(count, inFuture) {
    if (inFuture || count === 0) return "var(--pl-surface-muted)";
    if (count <= 2) return "rgba(0, 170, 69, 0.28)";
    if (count <= 5) return "rgba(0, 170, 69, 0.52)";
    if (count <= 8) return "rgba(0, 170, 69, 0.78)";
    return "#00aa45";
  }

  function handleMouseEnter(day, e) {
    if (!day.date || day.inFuture) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltipPos({
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });
    setHoveredDay(day);
  }

  function handleMouseLeave() {
    setHoveredDay(null);
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    const d = new Date(year, month - 1, day);
    return d.toLocaleDateString("default", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <div
      style={{
        position: "relative",
        background: "var(--pl-surface)",
        borderRadius: 12,
        border: "1px solid var(--pl-border)",
        overflow: "hidden",
        transition: "border-color 0.2s ease",
      }}
    >
      {/* Header */}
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
              color: "var(--pl-text)",
              flexShrink: 0,
            }}
          >
            <i className="devicon-github-original" style={{ fontSize: 19 }} />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 14.5, fontWeight: 700, color: "var(--pl-text)" }}>
                GitHub
              </span>
              <span
                style={{
                  fontSize: 11.5,
                  padding: "2px 9px",
                  borderRadius: 999,
                  background: "var(--pl-green-soft)",
                  border: "1px solid var(--pl-green-border)",
                  color: "var(--pl-green-text)",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--pl-green)",
                    display: "inline-block",
                  }}
                />
                {totalContributions.toLocaleString()} contributions
              </span>
            </div>
            <p
              className="pl-mono"
              style={{
                margin: "2px 0 0",
                fontSize: 11.5,
                color: "var(--pl-text-secondary)",
              }}
            >
              @{username}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {username && (
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="x-btn-outline"
              style={{ height: 30, padding: "0 10px", fontSize: 12 }}
            >
              <span>View</span>
              <ExternalLink size={12} />
            </a>
          )}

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
            <span>{isExpanded ? "Hide" : "Heatmap"}</span>
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
        </div>
      </div>

      {/* Expanded Heatmap Grid */}
      {isExpanded && (
        <div
          style={{
            padding: "14px 16px 16px",
            borderTop: "1px solid var(--pl-border)",
            background: "var(--pl-surface)",
          }}
        >
          <div style={{ overflowX: "auto", paddingBottom: 6 }}>
            <div style={{ minWidth: "max-content" }}>
              <div
                style={{
                  display: "flex",
                  height: 18,
                  fontSize: 11,
                  color: "var(--pl-text-secondary)",
                  fontWeight: 500,
                  paddingLeft: 28,
                  marginBottom: 4,
                }}
              >
                {monthLabels.map((m, i) => (
                  <span
                    key={i}
                    style={{
                      width: `${(weeks.length / 12) * 14}px`,
                      flexShrink: 0,
                    }}
                  >
                    {m.name}
                  </span>
                ))}
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                    fontSize: 9,
                    color: "var(--pl-text-secondary)",
                    fontWeight: 600,
                    justifyContent: "space-between",
                    paddingTop: 1,
                    paddingBottom: 2,
                    width: 22,
                    textAlign: "right",
                  }}
                >
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                </div>

                <div style={{ display: "flex", gap: 3 }}>
                  {weeks.map((week, wIdx) => (
                    <div
                      key={wIdx}
                      style={{ display: "flex", flexDirection: "column", gap: 3 }}
                    >
                      {week.map((day, dIdx) => (
                        <div
                          key={dIdx}
                          onMouseEnter={(e) => handleMouseEnter(day, e)}
                          onMouseLeave={handleMouseLeave}
                          style={{
                            width: 11,
                            height: 11,
                            borderRadius: 2.5,
                            background: getPeerlistGreenColor(day.count, day.inFuture),
                            border: "1px solid var(--pl-border)",
                            cursor: day.date && !day.inFuture ? "pointer" : "default",
                          }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 12,
              paddingTop: 10,
              borderTop: "1px solid var(--pl-border)",
              fontSize: 11,
              color: "var(--pl-text-secondary)",
            }}
          >
            <span>
              {maxCount > 0
                ? `Peak day: ${maxCount} contributions`
                : "No contributions recorded in this period"}
            </span>

            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span>Less</span>
              {[0, 2, 5, 8, 12].map((count) => (
                <span
                  key={count}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    background: getPeerlistGreenColor(count, false),
                    display: "inline-block",
                    border: "1px solid var(--pl-border)",
                  }}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      )}

      {hoveredDay && (
        <div
          style={{
            position: "fixed",
            left: tooltipPos.x,
            top: tooltipPos.y,
            transform: "translate(-50%, -100%)",
            background: "var(--pl-text)",
            color: "var(--pl-bg)",
            padding: "5px 10px",
            borderRadius: 7,
            fontSize: 11,
            fontWeight: 600,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            zIndex: 9999,
            boxShadow: "var(--pl-shadow-md)",
          }}
        >
          <span>
            {hoveredDay.count === 0
              ? "No contributions"
              : `${hoveredDay.count} contribution${hoveredDay.count > 1 ? "s" : ""}`}
          </span>
          <span style={{ opacity: 0.7, marginLeft: 5 }}>
            on {formatDate(hoveredDay.date)}
          </span>
        </div>
      )}
    </div>
  );
}
