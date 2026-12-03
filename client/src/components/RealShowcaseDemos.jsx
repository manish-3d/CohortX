import { useState } from "react";
import {
  ArrowUp,
  MessageSquare,
  ExternalLink,
  Code2,
  Mic,
  MicOff,
  Users,
  Play,
  Send,
  Terminal,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const HEATMAP_LEVELS = [
  0, 1, 2, 0, 3, 4, 2, 1, 3, 4, 2, 1, 0, 2,
  1, 3, 4, 2, 1, 2, 4, 3, 1, 2, 4, 3, 2, 1,
  2, 0, 1, 3, 4, 2, 1, 0, 2, 3, 4, 1, 2, 3,
  0, 2, 3, 4, 2, 1, 3, 4, 2, 1, 0, 3, 4, 2,
];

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
    <div className="wiora-inner-card">
      <div className="wi-head-row">
        <div className="wi-author">
          <img
            src="https://i.pravatar.cc/64?img=12"
            alt="Arjun Mehta"
            className="wi-avatar"
          />
          <div>
            <div className="wi-name">
              Arjun Mehta <CheckCircle2 size={13} color="#00aa45" />
            </div>
            <div className="wi-sub">@arjunmehta · Shipped 2h ago</div>
          </div>
        </div>

        <button
          type="button"
          className={`wi-upvote${upvoted ? " active" : ""}`}
          onClick={toggleUpvote}
        >
          <ArrowUp size={13} strokeWidth={2.5} />
          <span>{count}</span>
        </button>
      </div>

      <h3 className="wi-title">PulseFlow — Realtime Observability for AI Agents</h3>
      <p className="wi-desc">
        Stream live execution traces, inspect latency graphs, and debug multi-agent workflows in under 5ms.
      </p>

      <div className="wi-kv-box">
        <div className="wi-kv-row">
          <span>Stack</span>
          <strong>React · Node.js · Prisma · PostgreSQL</strong>
        </div>
        <div className="wi-kv-row">
          <span>Links</span>
          <div className="wi-pill-row">
            <span className="wi-pill"><Code2 size={12} /> GitHub</span>
            <span className="wi-pill green"><ExternalLink size={12} /> Live Demo</span>
          </div>
        </div>
      </div>

      <div className="wi-foot-note">
        <span><MessageSquare size={12} /> 24 builder comments</span>
        <span>Featured on CohortX Launchpad</span>
      </div>
    </div>
  );
}

export function RealProfileDemo() {
  const [following, setFollowing] = useState(false);

  return (
    <div className="wiora-inner-card">
      <div className="wi-head-row">
        <div className="wi-author">
          <img
            src="https://i.pravatar.cc/64?img=26"
            alt="Maya Chen"
            className="wi-avatar"
          />
          <div>
            <div className="wi-name">
              Maya Chen <CheckCircle2 size={13} color="#00aa45" />
            </div>
            <div className="wi-sub">@mayachen · AI Systems Engineer</div>
          </div>
        </div>

        <button
          type="button"
          className={`wi-action-btn${following ? " secondary" : ""}`}
          onClick={() => setFollowing((f) => !f)}
        >
          {following ? "Following" : "Follow"}
        </button>
      </div>

      <div className="wi-kv-box">
        <div className="wi-pow-head">
          <span>GitHub Contributions</span>
          <strong>1,248 this year</strong>
        </div>
        <div className="real-heatmap">
          {HEATMAP_LEVELS.map((lvl, idx) => (
            <span key={idx} className={`real-heat-cell l${lvl}`} />
          ))}
        </div>
      </div>

      <div className="wi-kv-box">
        <div className="wi-pow-head">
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
        </div>
      </div>
    </div>
  );
}

export function RealLiveDemo() {
  const [muted, setMuted] = useState(false);

  return (
    <div className="wiora-inner-card">
      <div className="wi-head-row">
        <div className="wi-author">
          <img
            src="https://i.pravatar.cc/64?img=12"
            alt="Arjun Mehta"
            className="wi-avatar"
          />
          <div>
            <div className="wi-name">WebSocket Architecture Teardown</div>
            <div className="wi-sub">Hosted by @arjunmehta</div>
          </div>
        </div>
        <span className="wi-live-badge">● LIVE · 14</span>
      </div>

      <div className="wi-kv-box">
        <div className="wi-kv-row">
          <span>Room</span>
          <strong>Room #4 · Audio &amp; Screen Share</strong>
        </div>
        <div className="wi-kv-row">
          <span>Stream</span>
          <strong>1080p · 0.4ms socket latency</strong>
        </div>
      </div>

      <div className="wi-chat-preview">
        <div className="wi-chat-line">
          <b>priya</b> <span>Clean socket reconnect logic!</span>
        </div>
        <div className="wi-chat-line">
          <b>dev_p</b> <span>Latency looks super low across regions.</span>
        </div>
      </div>

      <div className="wi-head-row" style={{ marginTop: 2 }}>
        <span className="wi-sub" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <Users size={13} /> 14 builders in room
        </span>
        <button
          type="button"
          className={`wi-action-btn${muted ? " secondary" : ""}`}
          onClick={() => setMuted((m) => !m)}
        >
          {muted ? <MicOff size={12} /> : <Mic size={12} />}
          <span>{muted ? "Mic Muted" : "Mic Active"}</span>
        </button>
      </div>
    </div>
  );
}

export function RealLiveCodingDemo() {
  const [output, setOutput] = useState("Compiled cleanly · 14 peers synced in 12ms");

  return (
    <div className="wiora-inner-card">
      <div className="wi-head-row">
        <div className="wi-pill-row">
          <span className="wi-pill green">FeedSocket.jsx</span>
          <span className="wi-pill">schema.prisma</span>
        </div>
        <button
          type="button"
          className="wi-action-btn"
          onClick={() => setOutput("42 tests passed · Ready to ship on Launchpad")}
        >
          <Play size={11} fill="currentColor" />
          <span>Run Snippet</span>
        </button>
      </div>

      <pre className="wi-code-block">
        <code>
          <span className="kw">export function</span>{" "}
          <span className="fn">useLiveRoom</span>(roomId) &#123;{"\n"}
          {"  "}
          <span className="kw">useEffect</span>(() =&gt; &#123;{"\n"}
          {"    "}socket.<span className="fn">emit</span>(
          <span className="str">"room:join"</span>, &#123; roomId &#125;);{"\n"}
          {"    "}
          <span className="kw">return</span> () =&gt; socket.
          <span className="fn">off</span>(
          <span className="str">"room:join"</span>);{"\n"}
          {"  "}&#125;, [roomId]);{"\n"}
          &#125;
        </code>
      </pre>

      <div className="wi-terminal-line">
        <Terminal size={13} color="#00aa45" />
        <span>{output}</span>
      </div>
    </div>
  );
}

export function RealChatDemo() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { out: false, text: "Hey! Just saw PulseFlow on Launchpad." },
    { out: true, text: "Thanks Priya! Appreciate the upvote." },
    { out: false, text: "Want to pair in Room #4 tonight?" },
  ]);

  function sendMessage(e) {
    e.preventDefault();
    const next = draft.trim();
    if (!next) return;
    setMessages((prev) => [...prev.slice(-2), { out: true, text: next }]);
    setDraft("");
  }

  return (
    <div className="wiora-inner-card">
      <div className="wi-head-row">
        <div className="wi-author">
          <img
            src="https://i.pravatar.cc/64?img=47"
            alt="Priya Sharma"
            className="wi-avatar"
          />
          <div>
            <div className="wi-name">Priya Sharma</div>
            <div className="wi-sub">● Online · Direct Inbox</div>
          </div>
        </div>
        <span className="wi-pill green"><Sparkles size={11} /> Connected</span>
      </div>

      <div className="wi-dm-thread">
        {messages.map((m, idx) => (
          <div key={idx} className={`wi-dm-bubble ${m.out ? "out" : "in"}`}>
            {m.text}
          </div>
        ))}
      </div>

      <form className="wi-dm-compose" onSubmit={sendMessage}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message to Priya..."
        />
        <button type="submit" aria-label="Send message">
          <Send size={13} />
        </button>
      </form>
    </div>
  );
}
