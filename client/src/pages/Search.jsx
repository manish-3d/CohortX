import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search as SearchIcon, Check, Users } from "lucide-react";
import api from "../services/api";
import AppLayout from "../layout/AppLayout";
import FollowButton from "../components/FollowButton";

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      handleSearch();
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  async function handleSearch() {
    try {
      setLoading(true);
      const res = await api.get(`/users/search?q=${encodeURIComponent(query.trim())}`);
      setUsers(res.data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="x-main-header">
        <div className="pl-header-top">
          <div>
            <h1 className="pl-header-title">
              Search{" "}
              <span
                className="pl-serif-italic"
                style={{ color: "var(--pl-green-text)", fontSize: 24 }}
              >
                People
              </span>
            </h1>
            <div className="pl-header-subtitle">
              Discover engineers, designers, and indie builders on CohortX
            </div>
          </div>
        </div>

        <div style={{ padding: "0 20px 14px" }}>
          <div className="x-search-bar" style={{ width: "100%" }}>
            <SearchIcon size={16} className="x-search-icon" />
            <input
              placeholder="Search builders by name, @username, or stack..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="x-spinner">
          <div className="x-spinner-circle" />
        </div>
      ) : users.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 20px" }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "var(--pl-green-soft)",
              color: "var(--pl-green-text)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
            }}
          >
            <Users size={22} />
          </div>
          <h2 className="pl-serif" style={{ fontSize: 28, marginBottom: 6 }}>
            No builders found
          </h2>
          <p style={{ fontSize: 14, color: "var(--pl-text-secondary)" }}>
            Try searching a different name or handle.
          </p>
        </div>
      ) : (
        <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {users.map((u) => (
            <div
              key={u.id}
              onClick={() => navigate(`/profile/${u.username}`)}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                padding: 16,
                borderRadius: 14,
                border: "1px solid var(--pl-border)",
                background: "var(--pl-surface)",
                cursor: "pointer",
                transition: "border-color 0.16s, background 0.16s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--pl-green-border)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--pl-border)";
              }}
            >
              <img
                src={u.avatar || "/default-avatar.svg"}
                alt={u.username}
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.svg";
                }}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1px solid var(--pl-border)",
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: "var(--pl-text)" }}>
                    {u.fullName || u.username}
                  </span>
                  <span className="pl-verified-badge">
                    <Check size={10} strokeWidth={3} />
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "var(--pl-text-secondary)", marginBottom: 6 }}>
                  @{u.username}
                </div>
                {u.bio && (
                  <p
                    style={{
                      fontSize: 13.5,
                      color: "var(--pl-text)",
                      lineHeight: 1.5,
                      margin: 0,
                    }}
                  >
                    {u.bio}
                  </p>
                )}
              </div>
              <div onClick={(e) => e.stopPropagation()}>
                <FollowButton userId={u.id} initialFollowing={false} />
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
