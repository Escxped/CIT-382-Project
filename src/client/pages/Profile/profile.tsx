import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./profile.css";

type JwtPayload = { name?: string; email?: string };

function getUserFromToken(): { name: string; email: string } | null {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded)) as JwtPayload;

    const email = typeof payload.email === "string" ? payload.email : "—";
    const name =
      typeof payload.name === "string" && payload.name.trim().length > 0
        ? payload.name
        : email;

    return { name, email };
  } catch {
    return null;
  }
}

type ProfilePrefs = {
  style: "streetwear" | "casual" | "business" | "formal";
  favoriteColors: string[];
  defaultFormality: "casual" | "business" | "formal";
};

const PREFS_KEY = "closet_profile_prefs";

const DEFAULT_PREFS: ProfilePrefs = {
  style: "casual",
  favoriteColors: ["black", "white", "navy"],
  defaultFormality: "casual",
};

export default function Profile() {
  const user = useMemo(() => getUserFromToken(), []);
  const [prefs, setPrefs] = useState<ProfilePrefs>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as ProfilePrefs;
      if (parsed?.style && parsed?.favoriteColors && parsed?.defaultFormality) {
        setPrefs(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  function toggleColor(color: string) {
    setPrefs((p) => {
      const exists = p.favoriteColors.includes(color);
      const nextColors = exists
        ? p.favoriteColors.filter((c) => c !== color)
        : [...p.favoriteColors, color];
      return { ...p, favoriteColors: nextColors };
    });
    setSaved(false);
  }

  function save() {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  }

  return (
    <div className="profile">
      <div className="profile-header">
        <div>
          <h1 className="profile-title">Profile</h1>
          <p className="profile-subtitle">Account + outfit preferences</p>

          <div className="profile-toplinks">
            <Link to="/dashboard" className="profile-back">
              ← Back to Dashboard
            </Link>

            <Link to="/assistant" className="profile-link">
              Outfit Assistant →
            </Link>
          </div>
        </div>

        <button className="profile-save" onClick={save}>
          {saved ? "Saved ✅" : "Save"}
        </button>
      </div>

      <div className="profile-card">
        <div className="profile-row">
          <div className="profile-label">Name</div>
          <div className="profile-value">{user?.name || "Not signed in"}</div>
        </div>

        <div className="profile-row">
          <div className="profile-label">Email</div>
          <div className="profile-value">{user?.email || "—"}</div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-card">
          <h3 className="profile-card-title">Preferred Style</h3>
          <select
            className="profile-select"
            value={prefs.style}
            onChange={(e) => {
              setPrefs((p) => ({
                ...p,
                style: e.target.value as ProfilePrefs["style"],
              }));
              setSaved(false);
            }}
          >
            <option value="streetwear">Streetwear</option>
            <option value="casual">Casual</option>
            <option value="business">Business</option>
            <option value="formal">Formal</option>
          </select>
        </div>

        <div className="profile-card">
          <h3 className="profile-card-title">Default Formality</h3>
          <select
            className="profile-select"
            value={prefs.defaultFormality}
            onChange={(e) => {
              setPrefs((p) => ({
                ...p,
                defaultFormality: e.target.value as ProfilePrefs["defaultFormality"],
              }));
              setSaved(false);
            }}
          >
            <option value="casual">Casual</option>
            <option value="business">Business</option>
            <option value="formal">Formal</option>
          </select>
        </div>

        <div className="profile-card">
          <h3 className="profile-card-title">Favorite Colors</h3>
          <div className="profile-chips">
            {[
              "black",
              "white",
              "navy",
              "gray",
              "beige",
              "brown",
              "green",
              "blue",
              "red",
            ].map((c) => {
              const active = prefs.favoriteColors.includes(c);
              return (
                <button
                  key={c}
                  className={`profile-chip ${active ? "active" : ""}`}
                  onClick={() => toggleColor(c)}
                  type="button"
                >
                  {c}
                </button>
              );
            })}
          </div>
          <p className="profile-hint">
            These will influence outfit suggestions later.
          </p>
        </div>
      </div>
    </div>
  );
}
