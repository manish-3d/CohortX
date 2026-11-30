import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import api from "../services/api";

export default function LikeButton({
  projectId,
  initialLikes = 0,
  initialLiked = false,
}) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(initialLiked);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLikes(initialLikes);
    setLiked(initialLiked);
  }, [projectId, initialLikes, initialLiked]);

  async function handleToggle(e) {
    e.stopPropagation();
    if (loading) return;

    try {
      setLoading(true);
      const res = await api.post(`/projects/${projectId}/like/toggle`);
      setLikes(res.data.likesCount);
      setLiked(res.data.liked);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      aria-pressed={liked}
      className={`pl-upvote-btn${liked ? " upvoted" : ""}`}
      title={liked ? "Remove upvote" : "Upvote project"}
    >
      <ArrowUp
        size={15}
        strokeWidth={2.5}
        style={{
          transition: "transform 0.15s ease",
          transform: liked ? "translateY(-1px)" : "none",
        }}
      />
      <span>{liked ? "Upvoted" : "Upvote"}</span>
      {likes > 0 && (
        <span
          className="pl-mono"
          style={{
            fontSize: 12,
            paddingLeft: 4,
            borderLeft: "1px solid currentColor",
            opacity: 0.85,
          }}
        >
          {likes}
        </span>
      )}
    </button>
  );
}
