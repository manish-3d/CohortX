import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import CohortXLogo from "../components/CohortXLogo";
import "./RedirectLogin.css";

import { Lock, Infinity as InfinityIcon, Shield, ArrowLeft, Info, AlertCircle } from "lucide-react";

function GithubIcon() {
  return (
    <svg className="oauth-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export default function RedirectLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const redirectTo = searchParams.get("redirect") || "/feed";
  const reason = searchParams.get("reason");

  function handleChange(e) {
    setErrorMsg("");
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    try {
      setLoading(true);
      const endpoint = tab === "login" ? "/auth/login" : "/auth/register";
      const res = await api.post(endpoint, form);

      const userData = res.data?.user || (res.data?.id ? res.data : null);
      const token = res.data?.token;
      if (!userData) {
        throw new Error("Unexpected server response");
      }

      login(userData, token);
      navigate(redirectTo);
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        (err.code === "ERR_NETWORK"
          ? "Cannot reach the CohortX API server. Make sure the backend server is running."
          : null);
      setErrorMsg(
        serverMsg ||
          `${tab === "login" ? "Login" : "Registration"} failed (${err.response?.status || "network error"})`
      );
    } finally {
      setLoading(false);
    }
  }

  function githubLogin() {
    const base = import.meta.env.VITE_API_URL || "http://localhost:10000";
    const params = new URLSearchParams({ redirect: redirectTo });
    window.location.href = `${base}/auth/github?${params.toString()}`;
  }

  const noticeCopy =
    reason === "session_expired"
      ? "Your session expired. Log back in to continue."
      : "Sign in to access Scroll, Launchpad, and your profile.";

  return (
    <div className="rl-root">
      <nav className="rl-nav">
        <CohortXLogo size={26} showText={true} to="/login" />
        <div className="rl-nav-note">
          New here? <Link to="/login">Explore CohortX</Link>
        </div>
      </nav>

      <div className="rl-stage">
        <div className="rl-stage-inner">
          {reason && (
            <div className="rl-notice">
              <Info size={16} strokeWidth={2} />
              <span>{noticeCopy}</span>
            </div>
          )}

          <div className="login-card" id="login-card">
            <div className="card-head">
              <h2>
                {tab === "login" ? (
                  <>Welcome <span style={{ fontStyle: "normal", color: "var(--rl-green-text)" }}>back</span></>
                ) : (
                  <>Create your <span style={{ fontStyle: "normal", color: "var(--rl-green-text)" }}>profile</span></>
                )}
              </h2>
              <p>
                {tab === "login"
                  ? "Log in to your proof-of-work network"
                  : "Claim your username on CohortX"}
              </p>
            </div>

            <div className="tab-toggle">
              {["login", "register"].map((t) => (
                <button
                  key={t}
                  className={`tab-btn${tab === t ? " active" : ""}`}
                  onClick={() => {
                    setErrorMsg("");
                    setTab(t);
                  }}
                  type="button"
                >
                  {t === "login" ? "Log in" : "Create Profile"}
                </button>
              ))}
            </div>

            <div className="oauth-row" style={{ gridTemplateColumns: "1fr" }}>
              <button className="oauth-btn" onClick={githubLogin} type="button">
                <GithubIcon /> Continue with GitHub
              </button>
            </div>

            <div className="divider">
              <span>or continue with email</span>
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
              {tab === "register" && (
                <div className="form-field">
                  <input
                    name="username"
                    type="text"
                    placeholder="your-handle"
                    value={form.username}
                    onChange={handleChange}
                    required
                    id="f-user"
                  />
                  <label htmlFor="f-user">Username</label>
                </div>
              )}
              <div className="form-field">
                <input
                  name="email"
                  type="email"
                  placeholder="you@domain.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  id="f-email"
                />
                <label htmlFor="f-email">Email address</label>
              </div>
              <div className="form-field">
                <input
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                  id="f-pass"
                />
                <label htmlFor="f-pass">Password</label>
              </div>

              {tab === "login" && (
                <div className="form-row-meta">
                  <label className="remember">
                    <input type="checkbox" /> Remember me
                  </label>
                  <a href="#reset" onClick={(e) => e.preventDefault()}>
                    Forgot password?
                  </a>
                </div>
              )}

              <button type="submit" className="btn-login" disabled={loading}>
                {loading
                  ? "Please wait…"
                  : tab === "login"
                    ? "Log in to CohortX"
                    : "Create Profile"}
              </button>
            </form>

            <p className="register-link">
              {tab === "login" ? (
                <>
                  Don’t have a profile?{" "}
                  <a onClick={() => setTab("register")}>Create one</a>
                </>
              ) : (
                <>
                  Already have a profile?{" "}
                  <a onClick={() => setTab("login")}>Log in</a>
                </>
              )}
            </p>

            <div className="trust-badges">
              {[
                { icon: Lock, label: "Secure" },
                { icon: InfinityIcon, label: "Free Forever" },
                { icon: Shield, label: "Proof of Work" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="trust-badge">
                  <Icon size={12} strokeWidth={2.5} /> {label}
                </div>
              ))}
            </div>
          </div>

          <Link to="/login" className="rl-back">
            <ArrowLeft size={14} strokeWidth={2} /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
