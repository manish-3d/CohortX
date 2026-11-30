import { useState } from "react";
import {
  ArrowUp,
  MessageSquare,
  ExternalLink,
  Code2,
  Home,
  Rocket,
  Video,
  User,
  Mic,
  MicOff,
  Monitor,
  PhoneOff,
  Play,
  Send,
  Terminal,
  CheckCircle2,
} from "lucide-react";
import CohortXLogo from "./CohortXLogo";

const HEATMAP_LEVELS = [
  0, 1, 2, 0, 3, 4, 2, 1, 3, 4, 2, 1, 0, 2,
  1, 3, 4, 2, 1, 2, 4, 3, 1, 2, 4, 3, 2, 1,
  2, 0, 1, 3, 4, 2, 1, 0, 2, 3, 4, 1, 2, 3,
  0, 2, 3, 4, 2, 1, 3, 4, 2, 1, 0, 3, 4, 2,
  1, 2, 4, 1, 0, 3, 2, 4, 3, 1, 2, 4, 3, 4,
];

function MiniAppFrame({ url, activeNav, children }) {
  const navItems = [
    { id: "feed", label: "Scroll", icon: Home },
    { id: "explore", label: "Launchpad", icon: Rocket },
    { id: "chat", label: "Inbox", icon: MessageSquare },
    { id: "live", label: "Live Rooms", icon: Video },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="real-app-frame">
      <div className="real-app-topbar">
        <div className="real-app-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="real-app-url">{url}</div>
      </div>

      <div className="real-app-body">
        <aside className="real-app-sidebar">
          <div className="real-app-brand">
            <CohortXLogo size={18} showText={true} to="/login" />
          </div>
          <div className="real-app-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={`real-app-nav-item${activeNav === item.id ? " active" : ""}`}
                >
                  <Icon size={13} strokeWidth={2.1} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </aside>

        <div className="real-app-main">{children}</div>
      </div>
    </div>
  );
}

export function RealProjectDemo() {
  const [upvoted, setUpvoted] = useState(true);
  const [count, setCount] = useState(184);

  function toggleUpvote() {
    setUpvoted((prev) => {
      setCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  }

  return (
    <MiniAppFrame url="cohortx.app/feed" activeNav="feed">
      <div className="real-feed-header">
        <span className="real-feed-tab active">Scroll</span>
        <span className="real-feed-tab">Following</span>
        <span className="real-feed-pill">+ Launch Project</span>
      </div>

      <div className="real-project-card">
        <div className="real-project-top">
          <div className="real-author">
            <img
              src="https://i.pravatar.cc/64?img=12"
              alt="Arjun Mehta"
              className="real-avatar"
            />
            <div>
              <div className="real-author-name">
                Arjun Mehta <CheckCircle2 size={11} color="#00aa45" />
              </div>
              <div className="real-author-handle">@arjunmehta · 2h ago</div>
            </div>
          </div>

          <button
            type="button"
            className={`real-upvote-btn${upvoted ? " active" : ""}`}
            onClick={toggleUpvote}
          >
            <ArrowUp size={12} strokeWidth={2.5} />
            <span>{count}</span>
          </button>
        </div>

        <h4 className="real-project-title">
          PulseFlow — Realtime Observability for AI Agents
        </h4>
        <p className="real-project-desc">
          Stream live execution traces, inspect latency graphs, and debug multi-agent workflows under 5ms.
        </p>

        <div className="real-project-chips">
          <span className="real-chip">
            <Code2 size={11} /> GitHub
          </span>
          <span className="real-chip green">
            <ExternalLink size={11} /> Live Demo
          </span>
          <span className="real-tag">React</span>
          <span className="real-tag">Prisma</span>
          <span className="real-tag">PostgreSQL</span>
        </div>

        <div className="real-project-footer">
          <span>
            <MessageSquare size={11} /> 24 comments
          </span>
          <span>Featured on Launchpad</span>
        </div>
      </div>
    </MiniAppFrame>
  );
}

export function RealProfileDemo() {
  const [following, setFollowing] = useState(false);

  return (
    <MiniAppFrame url="cohortx.app/profile/mayachen" activeNav="profile">
      <div className="real-profile-head">
        <div className="real-author">
          <img
            src="https://i.pravatar.cc/64?img=26"
            alt="Maya Chen"
            className="real-avatar lg"
          />
          <div>
            <div className="real-author-name">
              Maya Chen <CheckCircle2 size={12} color="#00aa45" />
            </div>
            <div className="real-author-handle">@mayachen · AI Systems Engineer</div>
          </div>
        </div>
        <button
          type="button"
          className={`real-follow-btn${following ? " following" : ""}`}
          onClick={() => setFollowing((f) => !f)}
        >
          {following ? "Following" : "Follow"}
        </button>
      </div>

      <div className="real-pow-grid">
        <div className="real-pow-box">
          <div className="real-pow-title">
            <span>GitHub Contributions</span>
            <strong>1,248 this year</strong>
          </div>
          <div className="real-heatmap">
            {HEATMAP_LEVELS.map((lvl, idx) => (
              <span key={idx} className={`real-heat-cell l${lvl}`} />
            ))}
          </div>
        </div>

        <div className="real-pow-box">
          <div className="real-pow-title">
            <span>LeetCode Verified</span>
            <strong>142 Solved</strong>
          </div>
          <div className="real-lc-bars">
            <div className="real-lc-row">
              <span>Easy</span>
              <div className="real-lc-track">
                <div className="real-lc-fill easy" style={{ width: "78%" }} />
              </div>
              <b>64</b>
            </div>
            <div className="real-lc-row">
              <span>Med</span>
              <div className="real-lc-track">
                <div className="real-lc-fill med" style={{ width: "62%" }} />
              </div>
              <b>62</b>
            </div>
            <div className="real-lc-row">
              <span>Hard</span>
              <div className="real-lc-track">
                <div className="real-lc-fill hard" style={{ width: "26%" }} />
              </div>
              <b>16</b>
            </div>
          </div>
        </div>
      </div>
    </MiniAppFrame>
  );
}

export function RealLiveDemo() {
  const [muted, setMuted] = useState(false);

  return (
    <MiniAppFrame url="cohortx.app/watch/room-4" activeNav="live">
      <div className="real-live-grid">
        <div className="real-live-stage">
          <div className="real-live-top">
            <span className="real-live-badge">● LIVE</span>
            <span className="real-live-viewers">14 builders watching</span>
          </div>

          <div className="real-live-screen">
            <div className="real-live-host-label">
              <img
                src="https://i.pravatar.cc/40?img=12"
                alt="Host"
                className="real-avatar sm"
              />
              <span>@arjunmehta is sharing screen · WebSocket Gateway</span>
            </div>
            <div className="real-live-preview-code">
              <div>io.to(roomId).emit("project:upvote", &#123; count: 185 &#125;);</div>
              <div className="muted">// 0.4ms latency · 14 peers synced</div>
            </div>
          </div>

          <div className="real-live-controls">
            <button
              type="button"
              className={`real-ctrl-btn${muted ? " muted" : ""}`}
              onClick={() => setMuted((m) => !m)}
            >
              {muted ? <MicOff size={12} /> : <Mic size={12} />}
              <span>{muted ? "Muted" : "Mic on"}</span>
            </button>
            <span className="real-ctrl-btn">
              <Monitor size={12} /> Sharing
            </span>
            <span className="real-ctrl-btn danger">
              <PhoneOff size={12} /> Leave
            </span>
          </div>
        </div>

        <div className="real-live-chat">
          <div className="real-live-chat-head">Room Chat</div>
          <div className="real-live-msgs">
            <div>
              <b>priya:</b> Clean socket reconnect logic!
            </div>
            <div>
              <b>dev_p:</b> Latency looks super low 🔥
            </div>
            <div>
              <b>maya:</b> Pushed the Prisma fix to main.
            </div>
          </div>
        </div>
      </div>
    </MiniAppFrame>
  );
}

export function RealLiveCodingDemo() {
  const [output, setOutput] = useState("✓ Compiled cleanly · Socket connected in 12ms");

  return (
    <MiniAppFrame url="cohortx.app/live/coding" activeNav="live">
      <div className="real-code-window">
        <div className="real-code-tabs">
          <span className="active">FeedSocket.jsx</span>
          <span>authMiddleware.js</span>
          <button
            type="button"
            className="real-run-btn"
            onClick={() =>
              setOutput("✓ 42 tests passed · Ready to ship to Launchpad")
            }
          >
            <Play size={10} fill="currentColor" /> Run
          </button>
        </div>

        <pre className="real-code-body">
          <code>
            <span className="kw">export function</span>{" "}
            <span className="fn">useLiveRoom</span>(roomId) &#123;{"\n"}
            {"  "}
            <span className="kw">useEffect</span>(() =&gt; &#123;{"\n"}
            {"    "}socket.<span className="fn">emit</span>(
            <span className="str">"room:join"</span>, &#123; roomId &#125;);
            {"\n"}
            {"    "}
            <span className="kw">return</span> () =&gt; socket.
            <span className="fn">off</span>(
            <span className="str">"room:join"</span>);{"\n"}
            {"  "}&#125;, [roomId]);{"\n"}
            &#125;
          </code>
        </pre>

        <div className="real-code-terminal">
          <Terminal size={11} color="#00aa45" />
          <span>{output}</span>
        </div>
      </div>
    </MiniAppFrame>
  );
}

export function RealChatDemo() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { out: false, text: "Hey! Just saw PulseFlow on Launchpad." },
    { out: true, text: "Thanks Priya! Appreciate the upvote 🙌" },
    { out: false, text: "Want to pair on the WebRTC room tonight?" },
  ]);

  function sendMessage(e) {
    e.preventDefault();
    const next = draft.trim();
    if (!next) return;
    setMessages((prev) => [...prev.slice(-3), { out: true, text: next }]);
    setDraft("");
  }

  return (
    <MiniAppFrame url="cohortx.app/chat" activeNav="chat">
      <div className="real-inbox-grid">
        <div className="real-inbox-list">
          <div className="real-inbox-item active">
            <img
              src="https://i.pravatar.cc/40?img=47"
              alt="Priya"
              className="real-avatar sm"
            />
            <div>
              <b>Priya Sharma</b>
              <span>Active now</span>
            </div>
          </div>
          <div className="real-inbox-item">
            <img
              src="https://i.pravatar.cc/40?img=33"
              alt="Dev"
              className="real-avatar sm"
            />
            <div>
              <b>Dev Patel</b>
              <span>2m ago</span>
            </div>
          </div>
          <div className="real-inbox-item">
            <img
              src="https://i.pravatar.cc/40?img=26"
              alt="Maya"
              className="real-avatar sm"
            />
            <div>
              <b>Maya Chen</b>
              <span>1h ago</span>
            </div>
          </div>
        </div>

        <div className="real-inbox-thread">
          <div className="real-inbox-msgs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`real-msg-bubble ${m.out ? "out" : "in"}`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form className="real-inbox-compose" onSubmit={sendMessage}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message Priya Sharma..."
            />
            <button type="submit" aria-label="Send message">
              <Send size={11} />
            </button>
          </form>
        </div>
      </div>
    </MiniAppFrame>
  );
}
