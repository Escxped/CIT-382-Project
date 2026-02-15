import { useEffect, useMemo, useRef, useState } from "react";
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
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")) return url;
  return `/${url}`;
}

const LS_KEY = "assistant:lastOutfits";
const LS_LIKES = "assistant:likedOutfits";

export default function SwipeAssistant() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as LocationState;

  const outfits = useMemo<Outfit[]>(() => {
    if (Array.isArray(state.outfits)) return state.outfits;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [state.outfits]);

  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState<Outfit[]>(() => {
    try {
      const raw = localStorage.getItem(LS_LIKES);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  const current = outfits[index];

  useEffect(() => {
    // if we arrived with outfits, store them (so refresh doesn't break)
    if (Array.isArray(state.outfits)) {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state.outfits));
      } catch {}
    }
  }, [state.outfits]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LIKES, JSON.stringify(liked));
    } catch {}
  }, [liked]);

  function next() {
    setDragX(0);
    setDragging(false);
    startXRef.current = null;

    setIndex((i) => Math.min(i + 1, Math.max(outfits.length - 1, 0)));
  }

  function dislike() {
    if (!current) return;
    next();
  }

  function like() {
    if (!current) return;
    setLiked((prev) => {
      const exists = prev.some((o) => o.id === current.id);
      return exists ? prev : [...prev, current];
    });
    next();
  }

  function reset() {
    setIndex(0);
    setLiked([]);
    try {
      localStorage.removeItem(LS_LIKES);
    } catch {}
  }

  // Mouse drag (simple “tinder-ish”)
  function onDown(e: React.MouseEvent) {
    if (!current) return;
    setDragging(true);
    startXRef.current = e.clientX;
  }
  function onMove(e: React.MouseEvent) {
    if (!dragging || startXRef.current == null) return;
    setDragX(e.clientX - startXRef.current);
  }
  function onUp() {
    if (!dragging) return;
    setDragging(false);

    // threshold
    if (dragX > 140) like();
    else if (dragX < -140) dislike();
    else setDragX(0);

    startXRef.current = null;
  }

  return (
    <div className="asst">
      <div className="asst-header">
        <h1>Swipe Outfits</h1>
        <p>Drag left/right or use buttons. Likes are saved.</p>

        <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
          <button className="asst-pill" onClick={() => navigate("/assistant/results")}>
            Back to results
          </button>
          <button className="asst-pill" onClick={() => navigate("/assistant")}>
            New prompt
          </button>
          <button className="asst-pill" onClick={reset}>
            Reset swipes
          </button>
          <button
            className="asst-pill"
            onClick={() => navigate("/assistant/results", { state: { outfits: liked } })}
            disabled={liked.length === 0}
          >
            View liked ({liked.length})
          </button>
        </div>
      </div>

      <div className="swipe-wrap">
        {outfits.length === 0 ? (
          <div className="asst-empty">
            <div className="asst-empty-title">No outfits yet.</div>
            <div className="asst-empty-sub">Generate outfits first, then come back here.</div>
          </div>
        ) : !current ? (
          <div className="asst-empty">
            <div className="asst-empty-title">You’re done!</div>
            <div className="asst-empty-sub">You swiped all outfits.</div>
          </div>
        ) : (
          <>
            <div className="swipe-stage">
              <div
                className="swipe-card"
                style={{
                  transform: `translateX(${dragX}px) rotate(${dragX * 0.06}deg)`,
                  transition: dragging ? "none" : "transform 180ms ease",
                }}
                onMouseDown={onDown}
                onMouseMove={onMove}
                onMouseUp={onUp}
                onMouseLeave={onUp}
              >
                <div className="swipe-badges">
                  <span className="swipe-badge">{index + 1} / {outfits.length}</span>
                  {dragX > 40 && <span className="swipe-like">LIKE</span>}
                  {dragX < -40 && <span className="swipe-nope">NOPE</span>}
                </div>

                <div className="swipe-title">Outfit</div>

                <div className="swipe-items">
                  {current.items.map((it) => (
                    <div key={it.id} className="asst-item-row">
                      {it.image_url ? (
                        <img className="asst-item-img" src={safeImgUrl(it.image_url)} alt={it.name || "item"} />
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

                <div className="asst-reason">{current.reason}</div>
              </div>
            </div>

            <div className="swipe-actions">
              <button className="swipe-btn swipe-btn-nope" onClick={dislike}>
                ✕
              </button>
              <button className="swipe-btn swipe-btn-like" onClick={like}>
                ❤
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

