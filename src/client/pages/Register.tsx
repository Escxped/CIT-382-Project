import { useState } from "react";
import "./login.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || "Registration failed.");
        return;
      }

      // backend returns { user, token }
      if (data?.token) {
        localStorage.setItem("token", data.token);
      }

      window.location.href = "/";
    } catch {
      setError("Network error. Is the API server running on 3001?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>

        <form className="auth-form" onSubmit={handleRegister}>
          <label className="auth-label">
            Name
            <input
              className="auth-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
              minLength={2}
            />
          </label>

          <label className="auth-label">
            Email
            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="auth-label">
            Password
            <input
              className="auth-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={6}
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <div className="auth-actions">
            <a className="auth-btn auth-btn-secondary" href="/login" style={{ textAlign: "center", lineHeight: "48px" }}>
              Back to Login
            </a>

            <button className="auth-btn auth-btn-primary" type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Account"}
            </button>
          </div>

          <div className="auth-links">
            <a className="auth-link" href="/login">
              ALREADY HAVE AN ACCOUNT?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
