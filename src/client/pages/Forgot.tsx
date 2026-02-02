import { useState } from "react";
import "./login.css";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setStatus("sending");

    try {
      // ✅ UI-only for now (no backend endpoint required yet)
      // Later we can call: POST /api/auth/forgot
      await new Promise((r) => setTimeout(r, 600));

      setStatus("sent");
      setMessage("If that email exists, we sent a reset link. Check your inbox.");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Forgot Password</h1>

        <form className="auth-form" onSubmit={handleSubmit}>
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

          {message && (
            <div className={status === "error" ? "auth-error" : "auth-success"}>
              {message}
            </div>
          )}

          <div className="auth-actions">
            <button
              type="submit"
              className="auth-btn auth-btn-primary"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Sending..." : "Send reset link"}
            </button>
          </div>

          <div className="auth-links">
            <a className="auth-link" href="/login">
              BACK TO LOGIN
            </a>
            <a className="auth-link" href="/register">
              CREATE AN ACCOUNT
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
