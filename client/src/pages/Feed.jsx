import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Image, Film, GitBranch, Globe, Rocket } from "lucide-react";
import api from "../services/api";
import ProjectCard from "../components/ProjectCard";
import StoryTray from "../components/StoryTray";
import AppLayout from "../layout/AppLayout";
import { useAuth } from "../context/AuthContext";

export default function Feed() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("foryou");

  useEffect(() => {
    loadFeed();
  }, []);

  useEffect(() => {
    function extractText(obj) {
      if (obj === null || obj === undefined) return "";
      if (typeof obj === "string") return obj;
      if (typeof obj === "number") return String(obj);
      if (Array.isArray(obj)) return obj.map(extractText).join(" ");
      if (typeof obj === "object") return Object.values(obj).map(extractText).join(" ");
      return "";
    }

    function handleSearch(event) {
      const query = (event.detail || "").toLowerCase().trim();
      if (!query) {
        setFilteredProjects(projects);
        return;
      }
      const filtered = projects.filter((project) =>
        extractText(project).toLowerCase().includes(query)
      );
      setFilteredProjects(filtered);
    }

    window.addEventListener("global-search", handleSearch);
    return () => window.removeEventListener("global-search", handleSearch);
  }, [projects]);

  async function loadFeed() {
    try {
      const res = await api.get("/feed");
      setProjects(res.data);
      setFilteredProjects(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      {/* ── Peerlist Scroll Header ── */}
      <div className="x-main-header">
        <div className="pl-header-top">
          <div>
            <h1 className="pl-header-title">
              Scroll{" "}
              <span
                className="pl-serif-italic"
                style={{ color: "var(--pl-green-text)", fontSize: 24 }}
              >
                feed
              </span>
            </h1>
            <div className="pl-header-subtitle">
              Show &amp; tell what you’re building with fellow developers
            </div>
          </div>
          <button
            className="x-btn-primary"
            style={{ height: 32, padding: "0 12px", fontSize: 12.5 }}
            onClick={() => navigate("/create")}
          >
            <Rocket size={13} />
            Launch
          </button>
        </div>

        <div className="x-tabs">
          <button
            className={`x-tab${activeTab === "foryou" ? " active" : ""}`}
            onClick={() => setActiveTab("foryou")}
          >
            For you
          </button>
          <button
            className={`x-tab${activeTab === "following" ? " active" : ""}`}
            onClick={() => setActiveTab("following")}
          >
            Following
          </button>
        </div>
      </div>

      {/* ── Peerlist Quick Show & Tell Composer ── */}
      <div className="x-compose">
        <img
          src={user?.avatar || "/default-avatar.svg"}
          alt=""
          className="x-compose-avatar"
          onClick={() => navigate(`/profile/${user?.username}`)}
          style={{ cursor: "pointer" }}
          onError={(e) => {
            e.currentTarget.src = "/default-avatar.svg";
          }}
        />
        <div className="x-compose-body">
          <div
            className="x-compose-input"
            style={{
              fontSize: 15,
              color: "var(--pl-text-secondary)",
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
            }}
            onClick={() => navigate("/create")}
          >
            Share a build, milestone, or proof of work...
          </div>
          <div className="x-compose-footer">
            <div className="x-compose-actions">
              <button
                className="x-compose-action-btn"
                title="Add screenshot"
                onClick={() => navigate("/create")}
              >
                <Image size={17} />
              </button>
              <button
                className="x-compose-action-btn"
                title="Add demo video"
                onClick={() => navigate("/create")}
              >
                <Film size={17} />
              </button>
              <button
                className="x-compose-action-btn"
                title="Link GitHub repo"
                onClick={() => navigate("/create")}
              >
                <GitBranch size={17} />
              </button>
              <button
                className="x-compose-action-btn"
                title="Link live demo"
                onClick={() => navigate("/create")}
              >
                <Globe size={17} />
              </button>
            </div>
            <button
              className="x-compose-post-btn"
              onClick={() => navigate("/create")}
            >
              Post on Scroll
            </button>
          </div>
        </div>
      </div>

      {/* ── Builder Highlights ── */}
      <StoryTray />

      {/* ── Feed Stream ── */}
      {loading ? (
        <div className="x-spinner">
          <div className="x-spinner-circle" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 24px" }}>
          <h2
            className="pl-serif"
            style={{
              fontSize: 32,
              marginBottom: 8,
              color: "var(--pl-text)",
            }}
          >
            Your Scroll is{" "}
            <span className="pl-serif-italic" style={{ color: "var(--pl-green-text)" }}>
              quiet
            </span>
          </h2>
          <p
            style={{
              fontSize: 14,
              color: "var(--pl-text-secondary)",
              margin: "0 auto 20px",
              maxWidth: 360,
              lineHeight: 1.55,
            }}
          >
            Follow builders on Launchpad or ship your first project to kick off your proof-of-work stream.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button
              className="x-btn-primary"
              onClick={() => navigate("/create")}
            >
              Launch a Project
            </button>
            <button
              className="x-btn-outline"
              onClick={() => navigate("/explore")}
            >
              Browse Launchpad
            </button>
          </div>
        </div>
      ) : (
        filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))
      )}
    </AppLayout>
  );
}
