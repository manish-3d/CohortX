import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Rocket } from "lucide-react";
import api from "../services/api";
import ProjectCard from "../components/ProjectCard";
import StoryTray from "../components/StoryTray";
import AppLayout from "../layout/AppLayout";

export default function Explore() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("trending");

  useEffect(() => {
    loadProjects();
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

  async function loadProjects() {
    try {
      const res = await api.get("/projects/explore");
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
      {/* ── Peerlist Launchpad Header ── */}
      <div className="x-main-header">
        <div className="pl-header-top">
          <div>
            <h1 className="pl-header-title">
              Peerlist{" "}
              <span
                className="pl-serif-italic"
                style={{ color: "var(--pl-green-text)", fontSize: 25 }}
              >
                Launchpad
              </span>
            </h1>
            <div className="pl-header-subtitle">
              Discover, test, and upvote developer projects shipped this week
            </div>
          </div>
          <button
            className="x-btn-primary"
            style={{ height: 32, padding: "0 12px", fontSize: 12.5 }}
            onClick={() => navigate("/create")}
          >
            <Rocket size={13} />
            Submit Build
          </button>
        </div>

        <div className="x-tabs">
          <button
            className={`x-tab${activeTab === "trending" ? " active" : ""}`}
            onClick={() => setActiveTab("trending")}
          >
            Trending
          </button>
          <button
            className={`x-tab${activeTab === "latest" ? " active" : ""}`}
            onClick={() => setActiveTab("latest")}
          >
            Latest
          </button>
          <button
            className={`x-tab${activeTab === "people" ? " active" : ""}`}
            onClick={() => {
              setActiveTab("people");
              navigate("/search");
            }}
          >
            Builders
          </button>
        </div>
      </div>

      {/* Builder Highlights */}
      <StoryTray />

      {/* Feed */}
      {loading ? (
        <div className="x-spinner">
          <div className="x-spinner-circle" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 20px" }}>
          <h2
            className="pl-serif"
            style={{
              fontSize: 30,
              marginBottom: 8,
              color: "var(--pl-text)",
            }}
          >
            No launches found
          </h2>
          <p
            style={{
              fontSize: 14,
              color: "var(--pl-text-secondary)",
              margin: 0,
            }}
          >
            Try another keyword or submit the first project on Launchpad.
          </p>
        </div>
      ) : (
        filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))
      )}
    </AppLayout>
  );
}
