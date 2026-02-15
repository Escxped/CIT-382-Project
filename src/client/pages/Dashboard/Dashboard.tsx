import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./dashboard.css";

type JwtPayload = { name?: string; email?: string };

function getUserLabelFromToken(): string | null {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const payloadPart = parts[1];
  if (!payloadPart) return null;

  try {
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as JwtPayload;

    return payload?.name || payload?.email || null;
  } catch {
    return null;
  }
}

type ClothingItem = {
  id: number;
  name: string | null;
  image_url: string | null;
  category: string; // "top" | "bottom" | "shoes" | "outerwear" | "accessory"
  primary_color: string | null;
  formality: string | null;
  created_at?: string | null;
};

function labelForCategory(cat: string) {
  const c = cat.toLowerCase();
  if (c === "top") return "Tops";
  if (c === "bottom") return "Bottoms";
  if (c === "shoes") return "Shoes";
  if (c === "outerwear") return "Outerwear";
  if (c === "accessory") return "Accessories";
  return cat;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const userLabel = useMemo(() => getUserLabelFromToken(), []);

  const [occasion, setOccasion] = useState("");

  // ✅ closet snapshot state
  const [closetLoading, setClosetLoading] = useState(true);
  const [closetError, setClosetError] = useState<string | null>(null);
  const [clothes, setClothes] = useState<ClothingItem[]>([]);

  // ✅ NEW: single helper to go to assistant with the prompt (no retyping)
  function goToAssistantWithPrompt(text: string) {
    const prompt = text.trim();
    if (!prompt) return;

    navigate("/assistant", {
      state: { prompt },
    });
  }

  function goSuggest() {
    goToAssistantWithPrompt(occasion);
  }

  useEffect(() => {
    async function loadCloset() {
      setClosetLoading(true);
      setClosetError(null);

      try {
        const res = await fetch("/api/clothes");
        const text = await res.text();
        const data = text ? (JSON.parse(text) as ClothingItem[]) : [];

        if (!res.ok) throw new Error("Failed to load closet snapshot");
        setClothes(Array.isArray(data) ? data : []);
      } catch (err) {
        setClosetError(err instanceof Error ? err.message : "Failed to load closet snapshot");
        setClothes([]);
      } finally {
        setClosetLoading(false);
      }
    }

    loadCloset();
  }, []);

  // ✅ compute counts
  const totalItems = clothes.length;

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      top: 0,
      bottom: 0,
      shoes: 0,
      outerwear: 0,
      accessory: 0,
    };

    for (const item of clothes) {
      const key = (item.category || "").toLowerCase();
      if (map[key] !== undefined) map[key] += 1;
    }

    return map;
  }, [clothes]);

  // ✅ optional: show 3 most recent items (fallback if created_at missing)
  const recent = useMemo(() => {
    const copy = [...clothes];
    copy.sort((a, b) => {
      const ta = a.created_at ? Date.parse(a.created_at) : a.id;
      const tb = b.created_at ? Date.parse(b.created_at) : b.id;
      return tb - ta;
    });
    return copy.slice(0, 3);
  }, [clothes]);

  return (
    <div className="dash">
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Dashboard</h1>
          <p className="dash-subtitle">{userLabel ? `Welcome back, ${userLabel}` : "Welcome back"}</p>
        </div>

        <div className="dash-actions">
          <Link to="/closet" className="dash-btn dash-btn-secondary">
            View Closet
          </Link>
          <Link to="/closet" className="dash-btn dash-btn-primary">
            + Upload Item
          </Link>
        </div>
      </div>

      {/* HERO: assistant-first */}
      <section className="dash-hero">
        <div className="dash-hero-left">
          <h2 className="dash-hero-title">What’s the occasion?</h2>
          <p className="dash-hero-text">
            Type something like: <span className="dash-muted">“I have a meeting Thursday at 3pm.”</span>{" "}
            and we’ll suggest 1–3 outfits from your closet.
          </p>

          <div className="dash-input-row">
            <input
              className="dash-input"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="e.g., I have a meeting Thursday at 3pm"
              onKeyDown={(e) => {
                if (e.key === "Enter") goSuggest();
              }}
            />
            <button className="dash-btn dash-btn-primary" onClick={goSuggest} disabled={!occasion.trim()}>
              Get outfits
            </button>
          </div>

          <div className="dash-chips">
            {/* ✅ UPDATED: chips now navigate to assistant with the prompt */}
            <button className="dash-chip" onClick={() => goToAssistantWithPrompt("Business casual meeting at 3pm")}>
              Business meeting
            </button>
            <button className="dash-chip" onClick={() => goToAssistantWithPrompt("Date night at 7pm")}>
              Date night
            </button>
            <button className="dash-chip" onClick={() => goToAssistantWithPrompt("Job interview tomorrow morning")}>
              Interview
            </button>
            <button className="dash-chip" onClick={() => goToAssistantWithPrompt("Gym session after class")}>
              Gym
            </button>
          </div>

          <div className="dash-hero-links">
            <Link to="/assistant" className="dash-link">
              Open assistant →
            </Link>
          </div>
        </div>

        {/* ✅ Snapshot: NOW REAL DATA */}
        <div className="dash-hero-right">
          <div className="dash-stat-card">
            <div className="dash-stat-title">Closet Snapshot</div>

            {closetLoading ? (
              <div className="dash-stat-big">Loading…</div>
            ) : closetError ? (
              <div className="dash-stat-big">—</div>
            ) : (
              <div className="dash-stat-big">{totalItems} items</div>
            )}

            {closetError && <p className="dash-subtitle">{closetError}</p>}

            <div className="dash-pill-row">
              <span className="dash-pill">
                {labelForCategory("top")}: {counts.top}
              </span>
              <span className="dash-pill">
                {labelForCategory("bottom")}: {counts.bottom}
              </span>
              <span className="dash-pill">
                {labelForCategory("shoes")}: {counts.shoes}
              </span>
              <span className="dash-pill">
                {labelForCategory("outerwear")}: {counts.outerwear}
              </span>
              <span className="dash-pill">
                {labelForCategory("accessory")}: {counts.accessory}
              </span>
            </div>

            {/* optional: show 3 most recent */}
            {!closetLoading && !closetError && recent.length > 0 && (
              <div style={{ marginTop: 12, opacity: 0.9 }}>
                <div style={{ fontWeight: 800, marginBottom: 6 }}>Recent</div>
                <div style={{ display: "grid", gap: 4 }}>
                  {recent.map((it) => (
                    <div key={it.id} style={{ fontSize: 13, opacity: 0.85 }}>
                      • {it.name || "Unnamed"} ({labelForCategory(it.category)})
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="dash-stat-foot" style={{ marginTop: 12 }}>
              <Link to="/closet" className="dash-link">
                Manage closet →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* LOWER: quick cards */}
      <section className="dash-grid">
        <div className="dash-card">
          <h3 className="dash-card-title">Closet</h3>
          <p className="dash-card-text">Upload and organize tops, bottoms, shoes, and more.</p>
          <Link className="dash-btn dash-btn-secondary" to="/closet">
            Open Closet
          </Link>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Outfit Generator</h3>
          <p className="dash-card-text">Get 1–3 outfits based on time, formality, and weather.</p>
          <Link className="dash-btn dash-btn-secondary" to="/assistant">
            Try Generator
          </Link>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Profile</h3>
          <p className="dash-card-text">Set preferences like style, colors, and formality.</p>
          <Link className="dash-btn dash-btn-secondary" to="/profile">
            View Profile
          </Link>
        </div>
      </section>

      <div className="dash-note">
        Tip: this page now reads your real closet items from the backend and shows live counts + recent uploads.
      </div>
    </div>
  );
}
