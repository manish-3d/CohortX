import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import CohortXLogo from "../components/CohortXLogo";
import "./RedirectLogin.css";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e) {
    setErrorMsg("");
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    try {
      setLoading(true);
      const res = await api.post("/auth/register", form);
      const userData = res.data?.user || (res.data?.id ? res.data : null);
      if (userData) {
        login(userData, res.data?.token);
        navigate("/feed");
      } else {
        navigate("/RedirectLogin");
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Registration failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rl-root">
      <nav className="rl-nav">
        <CohortXLogo size={26} showText={true} to="/login" />
        <div className="rl-nav-note">
          Already have a profile? <Link to="/RedirectLogin">Log in</Link>
        </div>
      </nav>

      <div className="rl-stage">
        <div className="rl-stage-inner">
          <div className="login-card">
            <div className="card-head">
              <h2>
                Create your{" "}
                <span style={{ fontStyle: "normal", color: "var(--rl-green-text)" }}>
                  profile
                </span>
              </h2>
              <p>Claim your developer handle on CohortX</p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  padding: "10px 12px",
                  marginBottom: 14,
                  borderRadius: 9,
                  background: "rgba(220, 38, 38, 0.08)",
                  border: "1px solid rgba(220, 38, 38, 0.25)",
                  color: "#dc2626",
                  fontSize: 13,
                  lineHeight: 1.45,
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-field">
                <input
                  name="username"
                  placeholder="your-handle"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
                <label>Username</label>
              </div>

              <div className="form-field">
                <input
                  type="email"
                  name="email"
                  placeholder="you@domain.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
                <label>Email address</label>
              </div>

              <div className="form-field">
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <label>Password</label>
              </div>

              <button type="submit" className="btn-login" disabled={loading}>
                {loading ? "Creating..." : "Create Profile"}
              </button>
            </form>

            <p className="register-link">
              Already have an account? <Link to="/RedirectLogin">Log in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
