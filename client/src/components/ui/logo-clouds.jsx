import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LOGOS } from "./logo-clouds-utils/logos";

const WIPE_DURATION = 0.92;
const WIPE_TIMES = [0, 0.4, 1];

const DEFAULT_LOGOS = LOGOS.map((l) => ({
  icon: (
    <l.Icon
      style={{ color: l.color }}
      aria-hidden="true"
    />
  ),
  name: l.name,
  id: l.name,
}));

function LogoItem({ logo, index, isWaving, stagger, totalCount, onDone }) {
  return (
    <motion.div
      aria-label={logo.name ?? "Logo"}
      animate={
        isWaving
          ? {
              clipPath: [
                "inset(0 0% 0 0)",
                "inset(0 100% 0 0)",
                "inset(0 0% 0 0)",
              ],
              filter: ["blur(0px)", "blur(8px)", "blur(0px)"],
              opacity: [1, 0.2, 1],
            }
          : {
              clipPath: "inset(0 0% 0 0)",
              filter: "blur(0px)",
              opacity: 1,
            }
      }
      transition={
        isWaving
          ? {
              clipPath: {
                duration: WIPE_DURATION,
                times: WIPE_TIMES,
                ease: ["easeIn", [0.16, 1, 0.3, 1]],
                delay: index * stagger,
              },
              filter: {
                duration: WIPE_DURATION * 0.9,
                times: WIPE_TIMES,
                ease: "easeInOut",
                delay: index * stagger,
              },
              opacity: {
                duration: WIPE_DURATION * 0.85,
                times: WIPE_TIMES,
                ease: "easeInOut",
                delay: index * stagger,
              },
            }
          : {
              duration: 0.3,
              ease: "easeOut",
            }
      }
      onAnimationComplete={() => {
        if (isWaving && index === totalCount - 1) onDone();
      }}
      whileHover={{
        scale: 1.07,
        opacity: 1,
        filter: "blur(0px)",
        transition: { type: "spring", stiffness: 340, damping: 24 },
      }}
      style={{
        display: "flex",
        width: "76px",
        flexShrink: 0,
        cursor: "default",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
      }}
    >
      <span
        style={{
          display: "flex",
          height: "40px",
          width: "40px",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--cx-text, #0d0f12)",
        }}
      >
        {logo.icon}
      </span>
      {logo.name && (
        <span
          style={{
            userSelect: "none",
            whiteSpace: "nowrap",
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.03em",
            color: "var(--cx-text-muted, #6b7280)",
          }}
        >
          {logo.name}
        </span>
      )}
    </motion.div>
  );
}

export default function LogoCloudSwap({
  logos = DEFAULT_LOGOS,
  title = "Trusted by the best builders",
  subtitle = "Developers across CohortX ship with the world's most ambitious stacks.",
  interval = 3200,
  stagger = 0.11,
  className = "",
}) {
  const [waving, setWaving] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setWaving(true), interval);
    return () => clearInterval(id);
  }, [interval]);

  return (
    <section
      className={`cx-logo-cloud ${className}`}
      style={{
        position: "relative",
        zIndex: 1,
        width: "100%",
        padding: "56px 16px 40px",
      }}
    >
      <div
        style={{
          margin: "0 auto",
          maxWidth: "672px",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontSize: "clamp(22px, 3vw, 28px)",
            fontWeight: 700,
            letterSpacing: "-0.025em",
            color: "var(--cx-text, #0d0f12)",
            margin: 0,
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            style={{
              marginTop: "10px",
              fontSize: "14px",
              color: "var(--cx-text-muted, #6b7280)",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div
        style={{
          margin: "36px auto 0",
          maxWidth: "1024px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: "28px 36px",
          }}
        >
          {logos.map((logo, i) => (
            <LogoItem
              key={logo.id ?? i}
              logo={logo}
              index={i}
              isWaving={waving}
              stagger={stagger}
              totalCount={logos.length}
              onDone={() => setWaving(false)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
