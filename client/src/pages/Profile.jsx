import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MessageSquare,
  MapPin,
  Link2,
  Calendar,
  ArrowLeft,
  Share2,
  Check,
  Briefcase,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import ProjectCard from "../components/ProjectCard";
import FollowButton from "../components/FollowButton";
import AvatarUpload from "../components/AvatarUpload";
import PageLoader from "../components/PageLoader";
import SocialLinks from "../components/SocialLinks";
import GithubStats from "../components/GithubStats";
import LeetcodeStats from "../components/LeetcodeStats";
import AppLayout from "../layout/AppLayout";

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const currentUser = auth?.user;

  const [profile, setProfile] = useState(null);
  const [followModal, setFollowModal] = useState(null);
  const [followUsers, setFollowUsers] = useState([]);
  const [followLoading, setFollowLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("projects");

  const isOwnProfile = Boolean(
    currentUser &&
      profile &&
      (currentUser.id === profile.id || currentUser.username === profile.username)
  );

  useEffect(() => {
    loadProfile();
  }, [username]);

  async function loadProfile() {
    try {
      const res = await api.get(`/users/${username}`);
      setProfile(res.data);
    } catch {
      console.log("Failed to load profile");
    }
  }

  async function openFollowList(type) {
    try {
      setFollowModal(type);
      setFollowLoading(true);
      const res = await api.get(`/users/${profile.id}/${type}`);
      setFollowUsers(res.data);
    } catch {
      console.log("Failed to load users");
    } finally {
      setFollowLoading(false);
    }
  }

  function visitUser(u) {
    setFollowModal(null);
    navigate(`/profile/${u.username}`);
  }

  const handleShareProfile = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!profile) {
    return (
      <AppLayout>
        <PageLoader />
      </AppLayout>
    );
  }

  const projects = profile.projects || [];
  const joinDate = new Date(profile.createdAt || Date.now());
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  return (
    <AppLayout>
      {/* ── Sticky Profile Header ── */}
      <div className="x-page-title">
        <button className="x-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <h1 style={{ margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {profile.fullName || profile.username}
            </h1>
            <span className="pl-verified-badge">
              <Check size={10} strokeWidth={3} />
            </span>
          </div>
          <div
            style={{
              fontSize: 12,
              color: "var(--pl-text-secondary)",
              fontWeight: 500,
            }}
          >
            {projects.length} {projects.length === 1 ? "launch" : "launches"}
          </div>
        </div>
      </div>

      {/* ── Peerlist Subtle Editorial Banner ── */}
      <div
        style={{
          height: 156,
          background: profile.banner
            ? `url(${profile.banner}) center/cover`
            : "linear-gradient(135deg, rgba(0, 170, 69, 0.14) 0%, rgba(0, 170, 69, 0.03) 55%, var(--pl-surface-muted) 100%)",
          borderBottom: "1px solid var(--pl-border)",
          position: "relative",
        }}
      />

      {/* ── Profile Identity Block ── */}
      <div style={{ padding: "0 20px 18px" }}>
        {/* Avatar + Actions Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginTop: -48,
            marginBottom: 14,
            gap: 12,
          }}
        >
          <div
            style={{
              width: 98,
              height: 98,
              borderRadius: "50%",
              border: "4px solid var(--pl-bg)",
              overflow: "hidden",
              background: "var(--pl-surface)",
              boxShadow: "var(--pl-shadow-sm)",
              flexShrink: 0,
            }}
          >
            {isOwnProfile ? (
              <AvatarUpload avatar={profile.avatar} />
            ) : (
              <img
                src={profile.avatar || "/default-avatar.svg"}
                alt=""
                onError={(e) => {
                  e.currentTarget.src = "/default-avatar.svg";
                }}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "50%",
                }}
              />
            )}
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button
              className="x-btn-outline"
              style={{ width: 34, height: 34, padding: 0 }}
              onClick={handleShareProfile}
              title="Copy profile link"
            >
              {copied ? <Check size={16} color="var(--pl-green-text)" /> : <Share2 size={16} />}
            </button>

            {!isOwnProfile && (
              <Link
                to={`/chat/${profile.id}`}
                className="x-btn-outline"
                style={{ height: 34, padding: "0 12px", textDecoration: "none" }}
              >
                <MessageSquare size={15} />
                <span>Message</span>
              </Link>
            )}

            {isOwnProfile ? (
              <Link
                to="/profile/edit"
                className="x-btn-outline"
                style={{ height: 34, padding: "0 14px", textDecoration: "none" }}
              >
                Edit profile
              </Link>
            ) : (
              <FollowButton userId={profile.id} />
            )}
          </div>
        </div>

        {/* Name & Handle */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--pl-text)",
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            {profile.fullName || profile.username}
          </h2>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "2px 9px",
              borderRadius: 999,
              background: "var(--pl-green-soft)",
              border: "1px solid var(--pl-green-border)",
              color: "var(--pl-green-text)",
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            <Briefcase size={11} />
            Builder
          </span>
        </div>

        <div
          className="pl-mono"
          style={{
            fontSize: 13,
            color: "var(--pl-text-secondary)",
            marginTop: 2,
            marginBottom: 12,
          }}
        >
          @{profile.username}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p
            style={{
              fontSize: 14.5,
              color: "var(--pl-text)",
              lineHeight: 1.55,
              margin: "0 0 12px",
            }}
          >
            {profile.bio}
          </p>
        )}

        {/* Meta info row */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 16px",
            fontSize: 13,
            color: "var(--pl-text-secondary)",
            marginBottom: 14,
          }}
        >
          {profile.location && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <MapPin size={14} />
              {profile.location}
            </span>
          )}
          {(profile.githubUsername || profile.linkedinUrl || profile.xUrl) && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Link2 size={14} />
              <span style={{ color: "var(--pl-green-text)", fontWeight: 500 }}>
                {profile.githubUsername
                  ? `github.com/${profile.githubUsername}`
                  : profile.xUrl || profile.linkedinUrl}
              </span>
            </span>
          )}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <Calendar size={14} />
            Joined {months[joinDate.getMonth()]} {joinDate.getFullYear()}
          </span>
        </div>

        {/* Followers / Following */}
        <div style={{ display: "flex", gap: 20, fontSize: 13.5 }}>
          <button
            onClick={() => openFollowList("following")}
            style={{
              background: "transparent",
              border: "none",
              padding: 0,
              cursor: "pointer",
              color: "var(--pl-text)",
              fontSize: 13.5,
            }}
          >
            <span style={{ fontWeight: 700 }}>
              {profile._count?.following || 0}
            </span>{" "}
            <span style={{ color: "var(--pl-text-secondary)" }}>Following</span>
          </button>
          <button
            onClick={() => openFollowList("followers")}
            style={{
              background: "transparent",
              border: "none",
              padding: 0,
              cursor: "pointer",
              color: "var(--pl-text)",
              fontSize: 13.5,
            }}
          >
            <span style={{ fontWeight: 700 }}>
              {profile._count?.followers || 0}
            </span>{" "}
            <span style={{ color: "var(--pl-text-secondary)" }}>Followers</span>
          </button>
        </div>
      </div>

      {/* ── Proof of Work Integrations ── */}
      {(profile.githubUsername ||
        profile.leetcodeUsername ||
        profile.leetcodeUrl ||
        profile.linkedinUrl ||
        profile.xUrl) && (
        <div
          style={{
            padding: "16px 20px 20px",
            borderTop: "1px solid var(--pl-border)",
            background: "var(--pl-surface-soft)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--pl-text-secondary)",
              }}
            >
              Proof of Work &amp; Links
            </span>
          </div>

          <SocialLinks
            githubUsername={profile.githubUsername}
            leetcodeUsername={profile.leetcodeUsername}
            leetcodeUrl={profile.leetcodeUrl}
            linkedinUrl={profile.linkedinUrl}
            xUrl={profile.xUrl}
          />

          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 12 }}>
            {profile.githubUsername && (
              <GithubStats username={profile.githubUsername} />
            )}
            {(profile.leetcodeUsername || profile.leetcodeUrl) && (
              <LeetcodeStats
                username={profile.leetcodeUsername || profile.leetcodeUrl}
              />
            )}
          </div>
        </div>
      )}

      {/* ── Profile Tabs ── */}
      <div
        className="x-tabs"
        style={{
          borderTop: "1px solid var(--pl-border)",
          borderBottom: "1px solid var(--pl-border)",
        }}
      >
        <button
          className={`x-tab${activeTab === "projects" ? " active" : ""}`}
          onClick={() => setActiveTab("projects")}
        >
          Projects
        </button>
        <button
          className={`x-tab${activeTab === "activity" ? " active" : ""}`}
          onClick={() => setActiveTab("activity")}
        >
          Scroll
        </button>
        <button
          className={`x-tab${activeTab === "media" ? " active" : ""}`}
          onClick={() => setActiveTab("media")}
        >
          Media
        </button>
        <button
          className={`x-tab${activeTab === "upvoted" ? " active" : ""}`}
          onClick={() => setActiveTab("upvoted")}
        >
          Upvoted
        </button>
      </div>

      {/* ── Projects List ── */}
      {projects.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 28px" }}>
          <h2
            className="pl-serif"
            style={{
              fontSize: 30,
              color: "var(--pl-text)",
              marginBottom: 6,
            }}
          >
            {isOwnProfile
              ? "No launches yet"
              : `@${profile.username} hasn't launched yet`}
          </h2>
          <p
            style={{
              fontSize: 14,
              color: "var(--pl-text-secondary)",
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            {isOwnProfile
              ? "Ship your first project to build your public proof-of-work portfolio."
              : "Their launched builds and Scroll updates will appear here."}
          </p>
        </div>
      ) : (
        projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))
      )}

      {/* ── Follow Modal ── */}
      {followModal && (
        <div
          className="x-modal-overlay"
          onClick={() => setFollowModal(null)}
        >
          <div
            className="x-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 420 }}
          >
            <div className="x-modal-header">
              <button
                className="x-modal-close"
                onClick={() => setFollowModal(null)}
              >
                ✕
              </button>
              <span className="x-modal-title">
                {followModal === "followers" ? "Followers" : "Following"}
              </span>
            </div>

            {followLoading ? (
              <div className="x-spinner" style={{ padding: "40px 0" }}>
                <div className="x-spinner-circle" />
              </div>
            ) : followUsers.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "40px 20px",
                  color: "var(--pl-text-secondary)",
                  fontSize: 14,
                }}
              >
                No builders yet
              </div>
            ) : (
              followUsers.map((u) => (
                <div
                  key={u.id}
                  className="x-follow-card"
                  onClick={() => visitUser(u)}
                >
                  <img
                    src={u.avatar || "/default-avatar.svg"}
                    alt=""
                    className="x-follow-avatar"
                    onError={(e) => {
                      e.currentTarget.src = "/default-avatar.svg";
                    }}
                  />
                  <div className="x-follow-info">
                    <div className="x-follow-name">
                      {u.fullName || u.username}
                    </div>
                    <div className="x-follow-handle">@{u.username}</div>
                    {u.bio && (
                      <div
                        style={{
                          fontSize: 13,
                          color: "var(--pl-text-secondary)",
                          marginTop: 4,
                          lineHeight: 1.4,
                        }}
                      >
                        {u.bio}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
