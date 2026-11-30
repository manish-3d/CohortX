import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { Copy, Check, Terminal } from "lucide-react";
import lightHands from "../assets/ascii_hands_transparent.png";
import darkHands from "../assets/ascii_hands_dark.png";
import { ASCII_HANDS_LINES } from "./asciiHandsData";
import "./AsciiAdamHands.css";

export default function AsciiAdamHands() {
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  const isDark = theme === "dark";

  function copyAscii() {
    const raw = ASCII_HANDS_LINES.join("\n");
    navigator.clipboard?.writeText(raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div
      className={`ascii-hands-wrapper ${isDark ? "dark" : "light"}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="ASCII Creation of Adam Hands"
    >
      <div className="ascii-hands-stage">
        {/* The Exact Pixel-Perfect ASCII Hands render from the Michelangelo Creation of Adam */}
        <img
          src={isDark ? darkHands : lightHands}
          alt="ASCII Creation of Adam Hands"
          className="ascii-hands-image"
          draggable={false}
        />

        {/* Dynamic Glowing Green Energy Spark between the fingertips */}
        <div className={`ascii-spark-anchor ${hovered ? "intense" : ""}`}>
          <div className="spark-halo" />
          <span className="spark-char s1">*</span>
          <span className="spark-char s2">#</span>
          <span className="spark-char s3">K</span>
          <span className="spark-char s4">*</span>
          <span className="spark-char s5">/^</span>
          <span className="spark-char s6">*</span>
          <span className="spark-char s7">n*</span>
        </div>
      </div>

      {/* Discrete Builder Controls: Copy & Inspect Monospace Terminal Text */}
      <div className="ascii-tools">
        <button
          type="button"
          className="btn-ascii-tool"
          onClick={copyAscii}
          title="Copy Creation of Adam ASCII art"
        >
          {copied ? <Check size={12} color="#00aa45" /> : <Copy size={12} />}
          <span>{copied ? "Copied ASCII!" : "Copy ASCII Art"}</span>
        </button>

        <button
          type="button"
          className={`btn-ascii-tool ${showRaw ? "active" : ""}`}
          onClick={() => setShowRaw(!showRaw)}
          title="Inspect raw monospace text"
        >
          <Terminal size={12} />
          <span>{showRaw ? "Hide Terminal View" : "Terminal View"}</span>
        </button>
      </div>

      {showRaw && (
        <div className="ascii-raw-drawer">
          <pre className="ascii-raw-pre">
            {ASCII_HANDS_LINES.join("\n")}
          </pre>
        </div>
      )}
    </div>
  );
}
