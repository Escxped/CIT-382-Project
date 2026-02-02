import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./navbar.css";

type JwtPayload = {
  name?: string;
  email?: string;
};

function getUserLabelFromToken(): string {
  const token = localStorage.getItem("token");
  if (!token) return "Account";

  const parts = token.split(".");
  if (parts.length !== 3) return "Account";

  const payloadPart = parts[1];
  if (!payloadPart) return "Account";

  try {
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as JwtPayload;

    return payload?.name || payload?.email || "Account";
  } catch {
    return "Account";
  }
}

export default function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const userLabel = getUserLabelFromToken();

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function logout() {
    localStorage.removeItem("token");
    setOpen(false);
    navigate("/login");
  }

  return (
    <header className="nav">
      <div className="nav-left">
        <Link to="/dashboard" className="nav-brand">
          ClosetApp
        </Link>

        <nav className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/closet">Closet</Link>
        </nav>
      </div>

      <div className="nav-right" ref={menuRef}>
        <button className="nav-avatar" onClick={() => setOpen((v) => !v)} type="button">
          <span className="nav-avatar-circle">
            {(userLabel?.[0] || "A").toUpperCase()}
          </span>
          <span className="nav-avatar-name">{userLabel}</span>
          <span className="nav-caret">▾</span>
        </button>

        {open && (
          <div className="nav-menu">
            <div className="nav-menu-header">
              <div className="nav-menu-name">{userLabel}</div>
            </div>

            <Link className="nav-menu-item" to="/help" onClick={() => setOpen(false)}>
              Help
            </Link>

            <button className="nav-menu-item nav-menu-danger" onClick={logout} type="button">
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
