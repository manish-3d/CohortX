import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import CohortXLogo from "../components/CohortXLogo";
import AsciiAdamHands from "../components/AsciiAdamHands";
import LogoCloudSwap from "../components/ui/logo-clouds";
import {
  RealProjectDemo,
  RealProfileDemo,
  RealLiveDemo,
  RealLiveCodingDemo,
  RealChatDemo,
} from "../components/RealShowcaseDemos";
import "./Login.css";

import {
  Rocket,
  User,
  Zap,
  Video,
  MessageSquare,
  Briefcase,
  Star,
  Globe,
  Shield,
  ArrowRight,
  Code2,
  Play,
  Send,
  Plus,
  Sun,
  Moon,
} from "lucide-react";

const DEMO_STEPS = [
  {
    icon: Rocket,
    eyebrow: "Launchpad",
    title: "Publish a build people can upvote",
    desc: "Show the live demo, GitHub repo, stack, upvotes, and launch notes in one clean project showcase.",
    demo: "project",
  },
  {
    icon: User,
    eyebrow: "Proof of Work",
    title: "Turn your work into a living portfolio",
    desc: "Bring launched projects, GitHub heatmaps, LeetCode streaks, and verified social proof together.",
    demo: "profile",
  },
  {
    icon: Video,
    eyebrow: "Live Rooms",
    title: "Go live without leaving the network",
    desc: "Host live coding sessions with real-time chat, viewers, and collaboration built right in.",
    demo: "live",
  },
  {
    icon: Code2,
    eyebrow: "Live Coding",
    title: "Prototype together in a focused workspace",
    desc: "Share a lightweight snippet editor, test outputs, and iterate alongside peers.",
    demo: "coding",
  },
  {
    icon: MessageSquare,
    eyebrow: "Inbox",
    title: "Keep builder conversations moving",
    desc: "Move from Scroll discovery to direct DMs, feedback threads, and instant Zoom calls.",
    demo: "chat",
  },
];

const FEATURE_DEMO_POSITIONS = [
  { top: "18px", left: "35%" },
  { top: "228px", left: "18%" },
  { top: "445px", left: "35%" },
  { top: "655px", left: "18%" },
  { top: "735px", left: "35%" },
];

const FEATURE_ARROW_TRIGGERS = ["20px", "235px", "455px", "675px", "885px"];

const FEATURE_ARROW_PATHS = [
  "M156 96 C330 244 640 80 844 312",
  "M844 372 C696 566 344 354 156 540",
  "M156 600 C348 780 624 568 844 756",
  "M844 816 C690 1016 334 802 156 984",
];

const COMMUNITY_USERS = [
  { name: "Arjun Mehta", avatar: "https://i.pravatar.cc/96?img=12", chat: "Just shipped my new portfolio on Launchpad." },
  { name: "Priya Sharma", avatar: "https://i.pravatar.cc/96?img=47", chat: "Live architecture review tonight?" },
  { name: "Dev Patel", avatar: "https://i.pravatar.cc/96?img=33", chat: "Need eyes on this REST API." },
  { name: "Maya Iyer", avatar: "https://i.pravatar.cc/96?img=26", chat: "Synced my GitHub & LeetCode proof of work." },
  { name: "Rohan Das", avatar: "https://i.pravatar.cc/96?img=59", chat: "Review my Docker setup on Scroll?" },
  { name: "Nisha Rao", avatar: "https://i.pravatar.cc/96?img=5", chat: "Pairing on auth flows in Room #4." },
  { name: "Kabir Khan", avatar: "https://i.pravatar.cc/96?img=68", chat: "My WebSocket demo is live now." },
  { name: "Sara Thomas", avatar: "https://i.pravatar.cc/96?img=44", chat: "Upvoted three React tools today." },
];

const COMMUNITY_RAIL = [...COMMUNITY_USERS, ...COMMUNITY_USERS];

const TAGS = [
  "React", "Node.js", "TypeScript", "Next.js", "PostgreSQL", "Prisma",
  "GraphQL", "Docker", "AWS", "Go", "Rust", "Python", "FastAPI",
  "Kubernetes", "Redis", "MongoDB", "WebSockets", "Open Source",
];

const FLOAT_CARDS = [
  { icon: Zap, label: "Projects Shipped", sub: "Launched on Launchpad" },
  { icon: Star, label: "Active Builders", sub: "Shipping in public" },
  { icon: Briefcase, label: "Proof of Work", sub: "GitHub & LeetCode synced" },
];

const PROOF = [
  { icon: Star, text: "Proof of work over empty resumes" },
  { icon: Rocket, text: "Weekly community Launchpad" },
  { icon: Briefcase, text: "Built for engineers & designers" },
  { icon: Shield, text: "Verified GitHub & LeetCode stats" },
  { icon: Globe, text: "60+ countries" },
];

function GithubIcon() {
  return (
    <svg className="oauth-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function DemoPreview({ type }) {
  if (type === "profile") return <RealProfileDemo />;
  if (type === "live") return <RealLiveDemo />;
  if (type === "coding") return <RealLiveCodingDemo />;
  if (type === "chat") return <RealChatDemo />;
  return <RealProjectDemo />;
}

function DemoChrome({ label, children }) {
  return (
    <div className="demo-chrome">
      <div className="demo-chrome-top">
        <span className="demo-dot" />
        <span className="demo-dot" />
        <span className="demo-dot" />
        <span className="demo-url">{label}</span>
      </div>
      {children}
    </div>
  );
}

function ProjectDemo() {
  const [projectName, setProjectName] = useState("Neon API Studio");
  const [demoUrl, setDemoUrl] = useState("https://demo.cohortx.app");
  const [tagInput, setTagInput] = useState("React");
  const [tags, setTags] = useState(["React", "Node", "Prisma"]);

  function addTag() {
    const nextTag = tagInput.trim();
    if (!nextTag) return;
    setTags((current) =>
      current.includes(nextTag) ? current : [...current.slice(-3), nextTag]
    );
    setTagInput("");
  }

  return (
    <DemoChrome label="cohortx.app/launchpad/neon-api">
      <div className="demo-project-hero">
        <div className="demo-play">
          <Rocket size={18} strokeWidth={2.2} />
        </div>
        <div className="demo-code-lines">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="demo-project-body">
        <div>
          <div className="demo-title-row">
            <h3>{projectName || "Untitled project"}</h3>
            <span>Launched</span>
          </div>
          <p>{demoUrl || "Paste a demo link to preview it here."}</p>
        </div>
        <div className="demo-form-grid">
          <label>
            Project name
            <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
          </label>
          <label>
            Demo URL
            <input value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} />
          </label>
        </div>
        <div className="demo-inline-form">
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTag()}
            placeholder="Add stack tag"
          />
          <button type="button" onClick={addTag}>
            <Plus size={14} /> Add
          </button>
        </div>
        <div className="demo-stack">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="demo-metrics">
          <span>▲ 184 Upvotes</span>
          <span>24 Comments</span>
          <span>Live Demo</span>
        </div>
      </div>
    </DemoChrome>
  );
}

function ProfileDemo() {
  const [name, setName] = useState("Maya Chen");
  const [headline, setHeadline] = useState("Full-stack engineer shipping AI tools.");
  const [skillInput, setSkillInput] = useState("WebSockets");
  const [skills, setSkills] = useState(["TypeScript", "Postgres", "WebSockets"]);
  const [following, setFollowing] = useState(false);

  function addSkill() {
    const nextSkill = skillInput.trim();
    if (!nextSkill) return;
    setSkills((current) =>
      current.includes(nextSkill) ? current : [...current.slice(-3), nextSkill]
    );
    setSkillInput("");
  }

  return (
    <DemoChrome label="cohortx.app/maya">
      <div className="demo-profile-head">
        <div className="demo-avatar">{(name || "M").slice(0, 1)}</div>
        <div className="demo-profile-copy">
          <h3>{name || "Your Name"}</h3>
          <p>{headline || "Add a short developer headline."}</p>
        </div>
        <button type="button" onClick={() => setFollowing((v) => !v)}>
          {following ? "Following" : "Follow"}
        </button>
      </div>
      <div className="demo-form-grid">
        <label>
          Display name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Headline
          <input value={headline} onChange={(e) => setHeadline(e.target.value)} />
        </label>
      </div>
      <div className="demo-profile-stats">
        <span><strong>18</strong> Launches</span>
        <span><strong>1,240</strong> GitHub commits</span>
        <span><strong>310</strong> LeetCode solved</span>
      </div>
      <div className="demo-inline-form">
        <input
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSkill()}
          placeholder="Add skill"
        />
        <button type="button" onClick={addSkill}>
          <Plus size={14} /> Add
        </button>
      </div>
      <div className="demo-skill-grid">
        {skills.map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
      <div className="demo-activity">
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} style={{ "--level": (i % 5) + 1 }} />
        ))}
      </div>
    </DemoChrome>
  );
}

function LiveDemo() {
  const [roomName, setRoomName] = useState("API Debug Jam");
  const [topic, setTopic] = useState("Fix feed socket reconnects");
  const [muted, setMuted] = useState(false);

  return (
    <DemoChrome label="cohortx.app/live/api-debug">
      <div className="demo-form-grid">
        <label>
          Room name
          <input value={roomName} onChange={(e) => setRoomName(e.target.value)} />
        </label>
        <label>
          Topic
          <input value={topic} onChange={(e) => setTopic(e.target.value)} />
        </label>
      </div>
      <div className="demo-live-grid">
        <div className="demo-live-stage">
          <div className="demo-live-badge"><span /> LIVE</div>
          <div className="demo-live-title">
            <strong>{roomName || "Untitled room"}</strong>
            <small>{topic || "Add a topic for viewers."}</small>
          </div>
          <div className="demo-terminal">
            <span>$ npm run dev</span>
            <span>✓ route /feed synced</span>
            <span>✓ socket connected</span>
          </div>
        </div>
        <div className="demo-live-side">
          <div className="demo-viewers">
            <User size={14} /> 128 watching
          </div>
          <div className="demo-mini-chat">
            <span>Great fix!</span>
            <span>Try caching feed.</span>
            <span>Ship it.</span>
          </div>
        </div>
      </div>
      <div className="demo-live-controls">
        <button type="button" onClick={() => setMuted((v) => !v)}>
          {muted ? "Muted" : "Mic on"}
        </button>
      </div>
    </DemoChrome>
  );
}

function LiveCodingDemo() {
  const [fileName, setFileName] = useState("FeedSocket.jsx");
  const [code, setCode] = useState("useEffect(() => {\n  connect(roomId);\n}, [roomId]);");
  const [output, setOutput] = useState("Ready to run snippet.");

  function runSnippet() {
    const lineCount = code.split("\n").filter(Boolean).length || 1;
    setOutput(`Compiled ${lineCount} line${lineCount > 1 ? "s" : ""} cleanly.`);
  }

  return (
    <DemoChrome label="cohortx.app/live/coding">
      <div className="demo-coding-head">
        <label>
          File
          <input value={fileName} onChange={(e) => setFileName(e.target.value)} />
        </label>
        <button type="button" onClick={runSnippet}>
          <Play size={14} /> Run
        </button>
      </div>
      <div className="demo-code-workspace">
        <div className="demo-code-tabs">
          <span className="active">{fileName || "Untitled.jsx"}</span>
          <span>Chat</span>
          <span>Preview</span>
        </div>
        <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck="false" />
        <div className="demo-code-output">
          <Code2 size={14} /> <span>{output}</span>
        </div>
      </div>
    </DemoChrome>
  );
}

function ChatDemo() {
  const [draft, setDraft] = useState("Can you review this PR?");
  const [messages, setMessages] = useState([
    { type: "inbound", text: "Can you review the Launchpad PR?" },
    { type: "outbound", text: "Yes, checking the socket flow now." },
    { type: "inbound", text: "Awesome. Project page is live too." },
  ]);

  function sendMessage() {
    const nextMessage = draft.trim();
    if (!nextMessage) return;
    setMessages((c) => [...c.slice(-3), { type: "outbound", text: nextMessage }]);
    setDraft("");
  }

  return (
    <DemoChrome label="cohortx.app/inbox">
      <div className="demo-chat-layout">
        <div className="demo-chat-list">
          <span className="active">AM</span>
          <span>PS</span>
          <span>DK</span>
        </div>
        <div className="demo-chat-thread">
          {messages.map((message, i) => (
            <div key={`${message.text}-${i}`} className={`demo-message ${message.type}`}>
              {message.text}
            </div>
          ))}
          <div className="demo-compose">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Write a reply..."
            />
            <button type="button" onClick={sendMessage}>
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </DemoChrome>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [activeDemo, setActiveDemo] = useState("project");
  const wioraTrackRef = useRef(null);

  const tagsDouble = useMemo(() => [...TAGS, ...TAGS], []);
  const activeFeatureIndex = DEMO_STEPS.findIndex((f) => f.demo === activeDemo);
  const safeFeatureIndex = activeFeatureIndex >= 0 ? activeFeatureIndex : 0;
  const activeFeature = DEMO_STEPS[safeFeatureIndex];

  useEffect(() => {
    let rafId = null;

    function handleScroll() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const track = wioraTrackRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const passed = Math.min(scrollable, Math.max(0, -rect.top));
        const progress = passed / scrollable;
        const nextIndex = Math.min(
          DEMO_STEPS.length - 1,
          Math.max(0, Math.floor(progress * DEMO_STEPS.length * 0.999))
        );
        const nextDemo = DEMO_STEPS[nextIndex].demo;
        setActiveDemo((prev) => (prev === nextDemo ? prev : nextDemo));
      });
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  function selectStep(index) {
    setActiveDemo(DEMO_STEPS[index].demo);
    const track = wioraTrackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = trackTop + ((index + 0.35) / DEMO_STEPS.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }

  function githubLogin() {
    window.location.href = `${import.meta.env.VITE_API_URL || "http://localhost:10000"}/auth/github`;
  }

  return (
    <div className="cx-root">
      <div className="pl-landing-backdrop" />

      {/* ── PEERLIST NAV ────────────────────────────────── */}
      <nav className="cx-nav">
        <CohortXLogo size={26} showText={true} to="/login" />
        <ul className="cx-nav-links">
          <li><a href="#features">Scroll &amp; Launchpad</a></li>
          <li><a href="#community">Builders</a></li>
          <li><a href="#join">Proof of Work</a></li>
        </ul>
        <div className="cx-nav-cta">
          <button
            type="button"
            className="btn-ghost"
            onClick={toggleTheme}
            style={{ width: 38, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
            title="Toggle Light/Dark theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button className="btn-ghost" onClick={() => navigate("/RedirectLogin")}>
            Log in
          </button>
          <button className="btn-primary" onClick={() => navigate("/RedirectLogin")}>
            Create Profile
          </button>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────── */}
      <section className="cx-hero">
        <div className="hero-content">
          <h1 className="hero-h1">
            Connect, build, and grow<br />
            with fellow developers.
          </h1>

          <p className="hero-sub">
            Launch projects, sync GitHub &amp; LeetCode, and collaborate in live rooms.
          </p>

          <div className="hero-actions">
            <button
              className="btn-hero-primary"
              onClick={() => navigate("/RedirectLogin")}
            >
              Claim your username &rarr;
            </button>
            <button className="btn-hero-secondary" onClick={githubLogin}>
              <GithubIcon /> Continue with GitHub
            </button>
          </div>

          {/* ── ASCII CREATION OF ADAM HANDS ────────────────── */}
          <AsciiAdamHands />
        </div>
      </section>

      {/* ── HIGHLIGHTS TICKER ────────────────────────────── */}
      <section className="cx-float-section">
        <div className="float-cards">
          {FLOAT_CARDS.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="float-card">
                <div className="float-card-icon">
                  <Icon size={17} strokeWidth={2} />
                </div>
                <div className="float-card-text">
                  <div className="label">{c.label}</div>
                  <div className="sub">{c.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── TECH STACK LOGO CLOUD SWAP ─────────────────── */}
      <LogoCloudSwap
        title="Built with modern engineering stacks"
        subtitle="Developers across CohortX ship with the world's most ambitious technologies."
      />

      {/* ── WIORA-STYLE 2-COLUMN WORKFLOW SHOWCASE (COHORTX THEME) */}
      <section className="cx-features" id="features">
        <div className="section-eyebrow">Everything you need</div>
        <h2 className="section-title">
          Built for how builders <span style={{ fontStyle: "normal", color: "var(--cx-accent-text)" }}>actually</span> ship
        </h2>
        <p className="section-sub">
          Scroll feed, weekly Launchpad, verified developer profiles, live rooms, and direct inbox in one focused workspace.
        </p>

        <div className="wiora-scroll-track" ref={wioraTrackRef}>
          <div className="wiora-sticky-frame">
            <div className="wiora-showcase">
              <div className="wiora-left">
                <div className="wiora-tabs" role="tablist" aria-label="CohortX workflows">
                  {DEMO_STEPS.map((step, idx) => {
                    const isActive = step.demo === activeDemo;
                    return (
                      <button
                        key={step.demo}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`wiora-tab${isActive ? " active" : ""}`}
                        onClick={() => selectStep(idx)}
                      >
                        {step.eyebrow}
                      </button>
                    );
                  })}
                </div>

                <div className="wiora-stepper">
                  <div className="wiora-stepper-line" aria-hidden="true" />
                  {DEMO_STEPS.map((step, idx) => {
                    const isActive = step.demo === activeDemo;
                    return (
                      <button
                        key={step.demo}
                        type="button"
                        className={`wiora-step${isActive ? " active" : ""}`}
                        onClick={() => selectStep(idx)}
                        aria-pressed={isActive}
                      >
                        <span className="wiora-step-num">{idx + 1}</span>
                        <div className="wiora-step-copy">
                          <div className="wiora-step-title">{step.title}</div>
                          <p className="wiora-step-desc">{step.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="wiora-right">
                <div
                  className="wiora-stage-card"
                  style={{ "--step-idx": safeFeatureIndex }}
                >
                  <div className="wiora-stage-bg" aria-hidden="true" />
                  <div className="wiora-stage-head">
                    <span className="wiora-stage-label">Your workspace</span>
                    <span className="wiora-stage-pill">{activeFeature.eyebrow}</span>
                  </div>

                  <div className="wiora-stage-viewport">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeFeature.demo}
                        className="wiora-stage-preview"
                        initial={{ opacity: 0, y: 38, scale: 0.91, filter: "blur(12px)" }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -32, scale: 0.93, filter: "blur(10px)" }}
                        transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <DemoPreview type={activeFeature.demo} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMMUNITY RAIL ──────────────────────────────── */}
      <section className="cx-testimonials" id="community">
        <div className="section-eyebrow">Community on Scroll</div>
        <h2 className="section-title">Builders shipping together</h2>
        <div className="community-marquee">
          <div className="community-track">
            {COMMUNITY_RAIL.map((u, i) => (
              <div className="community-person" key={`${u.name}-${i}`}>
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="community-avatar"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <span className="community-name">{u.name}</span>
                <div className="community-bubble">“{u.chat}”</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <div className="cx-cta" id="join">
        <h2>Your proof-of-work profile awaits</h2>
        <p>
          Join engineers building, launching, and growing together on CohortX.
        </p>
        <button
          className="btn-cta"
          onClick={() => navigate("/RedirectLogin")}
        >
          Create Free Profile →
        </button>
      </div>
    </div>
  );
}
