import {
  Flame,
  Rocket,
  Search,
  Bell,
  MessageSquare,
  Video,
  Sparkles,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  Plus,
  Check,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import CohortXLogo from "../../components/CohortXLogo";
import api from "../../services/api";

export default function LeftSidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
      logout();
      navigate("/login");
    } catch {
      logout();
      navigate("/login");
    }
  }

  const navItems = [
    { label: "Scroll", to: "/feed", icon: Flame },
    { label: "Launchpad", to: "/explore", icon: Rocket },
    { label: "Search People", to: "/search", icon: Search },
    { label: "Inbox", to: "/chat", icon: MessageSquare },
    { label: "Notifications", to: "/notifications", icon: Bell },
    { label: "Live Rooms", to: "/live", icon: Video, badge: "LIVE" },
    { label: "Highlights", to: "/story/create", icon: Sparkles },
    { label: "My Profile", to: `/profile/${user?.username}`, icon: User },
    { label: "Settings", to: "/profile/edit", icon: Settings },
  ];

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* ── CohortX Brand ── */}
      <div className="x-sidebar-logo">
        <CohortXLogo size={28} showText={true} />
      </div>

      {/* ── Navigation ── */}
      <nav className="x-nav">
        {navItems.map((item) => {
          const active =
            location.pathname === item.to ||
            (item.to !== "/feed" &&
              location.pathname.startsWith(item.to + "/"));
          const Icon = item.icon;

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`x-nav-item${active ? " active" : ""}`}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.2 : 1.85}
                className="x-nav-icon"
              />
              <span className="x-nav-label">
                <span>{item.label}</span>
                {item.badge && (
                  <span className="x-sidebar-live-pill">
                    <span className="x-sidebar-live-dot" />
                    {item.badge}
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* ── Primary Peerlist Green CTA ── */}
      <button className="x-post-btn" onClick={() => navigate("/create")}>
        <Plus size={17} strokeWidth={2.4} />
        <span>Launch Project</span>
      </button>

      {/* ── Theme Switcher ── */}
      <button
        type="button"
        className="pl-theme-toggle"
        onClick={toggleTheme}
        title="Switch color theme"
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          <span className="pl-theme-label">
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </span>
        </span>
        <span className="pl-theme-pill pl-theme-label">
          {theme === "dark" ? "DARK" : "LIGHT"}
        </span>
      </button>

      {/* ── User Card with Popover ── */}
      <div style={{ position: "relative" }} ref={menuRef}>
        {menuOpen && (
          <div className="x-user-popover">
            <button
              className="x-user-popover-item"
              onClick={() => {
                setMenuOpen(false);
                navigate(`/profile/${user?.username}`);
              }}
            >
              <User size={16} />
              <span>View Proof-of-Work Profile</span>
            </button>
            <button
              className="x-user-popover-item"
              onClick={() => {
                setMenuOpen(false);
                navigate("/profile/edit");
              }}
            >
              <Settings size={16} />
              <span>Profile Settings</span>
            </button>
            <button
              className="x-user-popover-item danger"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              <span>Log out @{user?.username}</span>
            </button>
          </div>
        )}

        <div
          className={`x-sidebar-user ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          title="Account options"
        >
          <img
            src={user?.avatar || "/default-avatar.png"}
            alt={user?.username}
            className="x-sidebar-user-avatar"
            onError={(e) => {
              e.currentTarget.src = "/default-avatar.svg";
            }}
          />
          <div className="x-sidebar-user-info">
            <div
              className="x-sidebar-user-name"
              style={{ display: "flex", alignItems: "center", gap: 5 }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.fullName || user?.username}
              </span>
              <span className="pl-verified-badge" title="Verified Builder">
                <Check size={10} strokeWidth={3} />
              </span>
            </div>
            <div className="x-sidebar-user-handle">@{user?.username}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
