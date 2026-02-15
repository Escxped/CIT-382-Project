import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./assistant.css";

type ClosetItem = {
  id: number;
  name: string | null;
  category: string;
  primary_color: string | null;
  formality: string | null;
  image_url: string | null;
};

type Outfit = {
  id: number;
  items: ClosetItem[];
  reason: string;
};

type LocationState = { outfits?: Outfit[] };

function labelForCategory(cat: string) {
  const c = (cat || "").toLowerCase();
  if (c === "top") return "Top";
  if (c === "bottom") return "Bottom";
  if (c === "shoes") return "Shoes";
  if (c === "outerwear") return "Outerwear";
  if (c === "accessory") return "Accessory";
  return cat;
}

function safeImgUrl(url: string) {
  // If backend returns "/uploads/xyz.jpg" it's fine.
  // If it returns full URL, also fine.
  // If it returns "uploads/xyz.jpg", add leading slash.
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")) return url;
  return `/${url}`;
}

const LS_KEY = "assistant:lastOutfits";

export default function AssistantResults() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as LocationState;

  const outfits = useMemo<Outfit[]>(() => {
    // 1) Prefer navigation state
    if (Array.isArray(state.outfits)) return state.outfits;

    // 2) Fallback to localStorage (so refresh still works)
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [state.outfits]);

  useEffect(() => {
    // keep localStorage synced if we arrived with state
    if (Array.isArray(state.outfits)) {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state.outfits));
      } catch {}
    }
  }, [state.outfits]);

  return (
    <div className="asst">
      <div className="asst-header">
        <h1>Outfit Results</h1>
        <p>Swipe through outfits like Tinder — or go back and try a new prompt.</p>

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button className="asst-pill" onClick={() => navigate("/assistant/swipe", { state: { outfits } })}>
            Open swipe view →
          </button>
          <button className="asst-pill" onClick={() => navigate("/assistant")}>
            New prompt
          </button>
        </div>
      </div>

      <div className="asst-results">
        {outfits.length === 0 ? (
          <div className="asst-empty">
            <div className="asst-empty-title">No outfits found.</div>
            <div className="asst-empty-sub">Go back and try another prompt.</div>
          </div>
        ) : (
          <div className="asst-grid">
            {outfits.map((o) => (
              <div key={o.id} className="asst-card">
                <div className="asst-card-title">Outfit</div>

                <div className="asst-card-items">
                  {o.items.map((it) => (
                    <div key={it.id} className="asst-item-row">
                      {it.image_url ? (
                        <img
                          className="asst-item-img"
                          src={safeImgUrl(it.image_url)}
                          alt={it.name || "clothing item"}
                        />
                      ) : (
                        <div className="asst-item-img asst-item-img--empty">No image</div>
                      )}

                      <div className="asst-item-info">
                        <div className="asst-item-name">
                          {it.name || "(unnamed)"} • {labelForCategory(it.category)}
                        </div>
                        <div className="asst-item-meta">
                          {it.primary_color || "color?"} • {it.formality || "any"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="asst-reason">{o.reason}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
