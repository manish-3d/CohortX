import { useState } from "react";
import api from "../services/api";

export default function FollowButton({ userId, initialFollowing = false }) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);

  async function handleFollow(e) {
    e.stopPropagation();
    try {
      setLoading(true);
      if (following) {
        await api.delete(`/users/${userId}/follow`);
        setFollowing(false);
      } else {
        await api.post(`/users/${userId}/follow`);
        setFollowing(true);
      }
    } catch {
      console.log("Action failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleFollow}
      disabled={loading}
      className={`x-follow-btn${following ? " following" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ height: 36, padding: "0 16px", fontSize: 15 }}
    >
      {loading
        ? "..."
        : following
          ? hovered
            ? "Unfollow"
            : "Following"
          : "Follow"}
    </button>
  );
}
