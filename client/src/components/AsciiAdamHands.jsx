import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import lightHands from "../assets/adam-dots-light.svg";
import darkHands from "../assets/adam-dots-dark.svg";
import "./AsciiAdamHands.css";

export default function AsciiAdamHands() {
  const { theme } = useTheme();
  const [hovered, setHovered] = useState(false);

  const isDark = theme === "dark";

  return (
    <div
      className={`ascii-hands-wrapper ${isDark ? "dark" : "light"}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Dot-Matrix Creation of Adam Hands"
    >
      <div className="ascii-hands-stage">
        <img
          src={isDark ? darkHands : lightHands}
          alt="Creation of Adam Hands"
          className="ascii-hands-image"
          draggable={false}
        />
      </div>
    </div>
  );
}
