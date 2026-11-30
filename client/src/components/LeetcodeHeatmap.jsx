import { useMemo, useState } from "react";

export default function LeetcodeHeatmap({ data = [], username = "" }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const submissionsMap = useMemo(() => {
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

  const { weeks, monthLabels, totalSubmissions, maxCount } = useMemo(() => {
    let latestDataDate = null;
    if (Array.isArray(data) && data.length > 0) {
      const dates = data.map((d) => d.date).filter(Boolean).sort();
      if (dates.length > 0) {
        latestDataDate = new Date(dates[dates.length - 1]);
      }
    }

    const today = new Date();
    let endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (latestDataDate && today.getFullYear() - latestDataDate.getFullYear() >= 1) {
      endDate = new Date(latestDataDate.getFullYear(), 11, 31);
    }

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
      const count = submissionsMap.get(dateStr) || 0;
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
      totalSubmissions: total,
      maxCount: max,
    };
  }, [submissionsMap, data]);

  function getColor(count, inFuture) {
    if (inFuture || count === 0) return "var(--pl-surface-muted)";
    if (count <= 2) return "rgba(245, 158, 11, 0.32)";
    if (count <= 5) return "rgba(245, 158, 11, 0.56)";
    if (count <= 8) return "rgba(245, 158, 11, 0.8)";
    return "#f59e0b";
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
    <div style={{ position: "relative" }}>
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
                <div key={wIdx} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {week.map((day, dIdx) => (
                    <div
                      key={dIdx}
                      onMouseEnter={(e) => handleMouseEnter(day, e)}
                      onMouseLeave={handleMouseLeave}
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: 2.5,
                        background: getColor(day.count, day.inFuture),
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
            ? `Most active day: ${maxCount} submissions`
            : "No submissions recorded in this period"}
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
                background: getColor(count, false),
                display: "inline-block",
                border: "1px solid var(--pl-border)",
              }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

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
              ? "No submissions"
              : `${hoveredDay.count} submission${hoveredDay.count > 1 ? "s" : ""}`}
          </span>
          <span style={{ opacity: 0.7, marginLeft: 5 }}>
            on {formatDate(hoveredDay.date)}
          </span>
        </div>
      )}
    </div>
  );
}
