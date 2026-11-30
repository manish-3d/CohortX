import { useRef } from "react";
import { Camera } from "lucide-react";
import api from "../services/api";

export default function AvatarUpload({ avatar }) {
  const inputRef = useRef();

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const form = new FormData();
    form.append("avatar", file);

    try {
      await api.post("/users/avatar", form);
      window.location.reload();
    } catch {
      alert("Upload failed");
    }
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        cursor: "pointer",
      }}
      onClick={() => inputRef.current.click()}
    >
      <img
        src={avatar || "/default-avatar.png"}
        alt="avatar"
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          objectFit: "cover",
        }}
      />

      {/* Camera overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0,
          transition: "opacity 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
      >
        <Camera size={28} color="#fff" />
      </div>

      <input
        type="file"
        ref={inputRef}
        hidden
        accept="image/*"
        onChange={upload}
      />
    </div>
  );
}
