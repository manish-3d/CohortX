import { Link } from "react-router-dom";

export default function CohortXLogo({
  size = 28,
  showText = true,
  to = "/feed",
  className = "",
  style = {},
}) {
  const boxSize = Math.max(28, size + 2);

  return (
    <Link
      to={to}
      className={`pl-brand-logo ${className}`}
      title="CohortX"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        padding: "6px 10px",
        borderRadius: "10px",
        textDecoration: "none",
        color: "var(--pl-text)",
        transition: "background 0.18s ease",
        userSelect: "none",
        ...style,
      }}
    >
      {/* ── Peerlist-Inspired Green Rounded Emblem ── */}
      <div
        style={{
          width: boxSize,
          height: boxSize,
          borderRadius: "9px",
          background: "linear-gradient(135deg, #00aa45 0%, #008c39 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          boxShadow: "0 2px 8px rgba(0, 170, 69, 0.28)",
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width={Math.round(boxSize * 0.6)}
          height={Math.round(boxSize * 0.6)}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ display: "block" }}
        >
          <path d="M8 6.5L4 12l4 5.5" />
          <path d="M16 6.5l4 5.5-4 5.5" />
          <path d="M13.5 5.5l-3 13" />
        </svg>
      </div>

      {/* ── Brand Typography: CohortX ── */}
      {showText && (
        <span
          className="cohortx-brand-name"
          style={{
            fontFamily: "var(--pl-font)",
            fontWeight: 700,
            fontSize: "19px",
            letterSpacing: "-0.03em",
            display: "inline-flex",
            alignItems: "center",
            lineHeight: 1,
            color: "var(--pl-text)",
          }}
        >
          Cohort
          <span
            style={{
              color: "var(--pl-green)",
              fontFamily: "var(--pl-serif)",
              fontStyle: "normal",
              fontWeight: 400,
              fontSize: "23px",
              marginLeft: "1px",
              lineHeight: 0.9,
            }}
          >
            X
          </span>
        </span>
      )}
    </Link>
  );
}
