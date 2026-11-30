import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api";
import AppLayout from "../layout/AppLayout";
import PageLoader from "../components/PageLoader";
import ProjectCard from "../components/ProjectCard";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProject();
  }, [id]);

  async function loadProject() {
    try {
      setLoading(true);
      const res = await api.get(`/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="x-page-title">
        <button className="x-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
        </button>
        <h1>Project Launch</h1>
      </div>

      {loading ? (
        <PageLoader text="Loading project..." />
      ) : project ? (
        <ProjectCard project={project} />
      ) : (
        <div style={{ textAlign: "center", padding: "64px 20px" }}>
          <h2 className="pl-serif" style={{ fontSize: 28, marginBottom: 6 }}>
            Launch not found
          </h2>
          <p style={{ fontSize: 14, color: "var(--pl-text-secondary)" }}>
            This project may have been deleted or moved.
          </p>
        </div>
      )}
    </AppLayout>
  );
}
