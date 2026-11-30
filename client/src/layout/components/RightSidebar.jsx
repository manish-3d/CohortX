import {
  Search,
  X,
  Radio,
  Eye,
  Video,
  Rocket,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import FollowButton from "../../components/FollowButton";

export default function RightSidebar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const [lives, setLives] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);

  useEffect(() => {
    loadLives();
    loadSuggested();
    const interval = setInterval(loadLives, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const t = setTimeout(searchUsers, 300);
    return () => clearTimeout(t);
  }, [query]);

  async function loadLives() {
    try {
      const res = await api.get("/live");
      setLives(res.data || []);
    } catch {}
  }

  async function loadSuggested() {
    try {
      const res = await api.get("/users/search?q=");
      setSuggestedUsers((res.data || []).slice(0, 4));
    } catch {}
  }

  async function searchUsers() {
    if (!query.trim()) {
      setUsers([]);
      setSearchOpen(false);
      return;
    }
    try {
      const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
      setUsers(res.data || []);
      setSearchOpen(true);
    } catch {
      setUsers([]);
      setSearchOpen(false);
    }
  }

  function openProfile(username) {
    setQuery("");
    setUsers([]);
    setSearchOpen(false);
    navigate(`/profile/${username}`);
  }

  function clearSearch() {
    setQuery("");
    setUsers([]);
    setSearchOpen(false);
    inputRef.current?.focus();
  }

  const trendingTopics = [
    {
      category: "Launchpad · DevTools",
      topic: "#BuildInPublic & Indie SaaS",
      count: "482 launches",
    },
    {
      category: "Engineering · Scroll",
      topic: "React 19 & Server Actions",
      count: "1.9K discussions",
    },
    {
      category: "Open Source · Systems",
      topic: "WebSockets & WebRTC Rooms",
      count: "640 projects",
    },
    {
      category: "Proof of Work · DSA",
      topic: "GitHub & LeetCode Streaks",
      count: "3.2K builders",
    },
  ];

  return (
    <>
      {/* ── Peerlist Search Bar ── */}
      <div className="x-search">
        <div className={`x-search-bar${focused ? " focused" : ""}`}>
          <Search size={15} className="x-search-icon" />
          <input
            ref={inputRef}
            value={query}
            placeholder="Search builders, projects..."
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() =>
              setTimeout(() => {
                setFocused(false);
                if (!query) setSearchOpen(false);
              }, 200)
            }
          />
          {query && (
            <button
              onClick={clearSearch}
              className="x-search-clear-btn"
              type="button"
            >
              <X size={11} color="#fff" />
            </button>
          )}
        </div>

        {/* Search dropdown */}
        {searchOpen && users.length > 0 && (
          <div className="x-search-dropdown">
            {users.map((item) => (
              <div
                key={item.id}
                className="x-search-result"
                onClick={() => openProfile(item.username)}
              >
                <img
                  src={item.avatar || "/default-avatar.png"}
                  alt=""
                  className="x-search-result-avatar"
                  onError={(e) => {
                    e.currentTarget.src = "/default-avatar.svg";
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="x-search-result-name">
                    {item.fullName || item.username}
                  </div>
                  <div className="x-search-result-handle">
                    @{item.username}
                  </div>
                </div>
                <ArrowUpRight size={14} color="var(--pl-text-secondary)" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Launchpad Spotlight Card ── */}
      <div className="x-panel">
        <div className="x-premium-card">
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "var(--pl-green-text)",
              marginBottom: 6,
            }}
          >
            <Rocket size={13} />
            <span>Peerlist Launchpad</span>
          </div>
          <div className="x-premium-title">
            Ship your <span className="pl-serif-italic">proof of work</span>
          </div>
          <div className="x-premium-text">
            Launch side projects, share live demos, and collect upvotes from fellow engineers.
          </div>
          <button
            className="x-premium-btn"
            onClick={() => navigate("/create")}
          >
            <Rocket size={14} />
            Launch a Project
          </button>
        </div>
      </div>

      {/* ── Live Builder Rooms ── */}
      <div className="x-panel">
        <div
          className="x-panel-title"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="x-sidebar-live-pill">
              <span className="x-sidebar-live-dot" />
              LIVE
            </span>
            <span>Builder Rooms</span>
          </div>
          <button
            onClick={() => navigate("/live")}
            className="x-space-quick-btn"
            title="Start a live room"
          >
            + Host
          </button>
        </div>

        {lives.length > 0 ? (
          lives.slice(0, 2).map((live) => (
            <div
              key={live.id}
              className="x-space-card"
              onClick={() => navigate(`/watch/${live.id}`)}
            >
              <div className="x-space-header">
                <div className="x-space-ring-wrapper">
                  <img
                    src={live.host?.avatar || "/default-avatar.png"}
                    alt=""
                    className="x-space-avatar"
                    onError={(e) => {
                      e.currentTarget.src = "/default-avatar.svg";
                    }}
                  />
                  <div className="x-space-pulse-ring" />
                </div>
                <div className="x-space-meta">
                  <div className="x-space-live-status">
                    <span className="x-space-waves">
                      <span className="wave bar1" />
                      <span className="wave bar2" />
                      <span className="wave bar3" />
                    </span>
                    <span>LIVE SESSION</span>
                  </div>
                  <div className="x-space-title">{live.title}</div>
                  <div className="x-space-host">
                    by <b>@{live.host?.username || "builder"}</b>
                  </div>
                </div>
              </div>

              <div className="x-space-footer">
                <div className="x-space-listeners">
                  <Eye size={13} />
                  <span>{live.viewerCount || 1} watching</span>
                </div>
                <div
                  className="x-space-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  {live.zoomJoinUrl ? (
                    <a
                      href={live.zoomJoinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="x-space-btn zoom"
                    >
                      <Video size={12} />
                      Join Room
                    </a>
                  ) : (
                    <button
                      onClick={() => navigate(`/watch/${live.id}`)}
                      className="x-space-btn"
                    >
                      Watch Live
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="x-space-empty">
            <div className="x-space-empty-icon">
              <Radio size={18} />
            </div>
            <div className="x-space-empty-title">Pair & Build Together</div>
            <div className="x-space-empty-desc">
              Start a WebRTC stream or Zoom jam for live architecture reviews.
            </div>
            <button
              onClick={() => navigate("/live")}
              className="x-space-start-btn"
            >
              <Video size={14} />
              Open Live Rooms
            </button>
          </div>
        )}
      </div>

      {/* ── Trending on Scroll ── */}
      <div className="x-panel">
        <div className="x-panel-title">Trending on Scroll</div>

        {trendingTopics.map((item, i) => (
          <div
            key={i}
            className="x-trending-item"
            onClick={() =>
              navigate(`/explore?q=${encodeURIComponent(item.topic)}`)
            }
          >
            <div className="x-trending-text">
              <div className="x-trending-overline">{item.category}</div>
              <div className="x-trending-topic">{item.topic}</div>
              <div className="x-trending-count">{item.count}</div>
            </div>
            <span className="x-trending-more">
              <ArrowUpRight size={15} />
            </span>
          </div>
        ))}

        <div
          className="x-panel-show-more"
          onClick={() => navigate("/explore")}
        >
          Explore Launchpad →
        </div>
      </div>

      {/* ── Active Builders ── */}
      {suggestedUsers.length > 0 && (
        <div className="x-panel">
          <div className="x-panel-title">Builders to Follow</div>
          {suggestedUsers.map((u) => (
            <div
              key={u.id}
              className="x-follow-card"
              onClick={() => navigate(`/profile/${u.username}`)}
            >
              <img
                src={u.avatar || "/default-avatar.png"}
                alt=""
                className="x-follow-avatar"
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.svg";
                }}
              />
              <div className="x-follow-info">
                <div
                  className="x-follow-name"
                  style={{ display: "flex", alignItems: "center", gap: 4 }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                    {u.fullName || u.username}
                  </span>
                  <span className="pl-verified-badge">
                    <Check size={9} strokeWidth={3} />
                  </span>
                </div>
                <div className="x-follow-handle">@{u.username}</div>
              </div>
              <div onClick={(e) => e.stopPropagation()}>
                <FollowButton userId={u.id} initialFollowing={false} />
              </div>
            </div>
          ))}
          <div
            className="x-panel-show-more"
            onClick={() => navigate("/search")}
          >
            Discover all builders →
          </div>
        </div>
      )}

      {/* ── Footer Links ── */}
      <div className="x-footer-links">
        <a href="#terms" onClick={(e) => e.preventDefault()}>Terms</a>
        <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy</a>
        <a href="#guidelines" onClick={(e) => e.preventDefault()}>Guidelines</a>
        <span>© 2026 CohortX</span>
      </div>
    </>
  );
}
