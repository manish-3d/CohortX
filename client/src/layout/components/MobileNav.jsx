import { Flame, Rocket, Search, Bell, MessageSquare, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function MobileNav() {
  const { user } = useAuth();
  const location = useLocation();

  const items = [
    { to: "/feed", icon: Flame, label: "Scroll" },
    { to: "/explore", icon: Rocket, label: "Launchpad" },
    { to: "/search", icon: Search, label: "Search" },
    { to: "/notifications", icon: Bell, label: "Activity" },
    { to: "/chat", icon: MessageSquare, label: "Inbox" },
    { to: `/profile/${user?.username}`, icon: User, label: "Profile" },
  ];

  return (
    <div className="x-mobile-nav">
      {items.map((item) => {
        const active =
          location.pathname === item.to ||
          location.pathname.startsWith(item.to + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            className="x-mobile-nav-item"
            title={item.label}
            style={{
              color: active ? "var(--pl-green-text)" : "var(--pl-text-secondary)",
              background: active ? "var(--pl-green-soft)" : "transparent",
            }}
          >
            <Icon size={21} strokeWidth={active ? 2.3 : 1.8} />
          </Link>
        );
      })}
    </div>
  );
}
