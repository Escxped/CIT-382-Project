import { useEffect, useMemo, useRef, useState } from "react";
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

type Msg =
  | { role: "assistant"; text: string; outfits?: Outfit[] }
  | { role: "user"; text: string };

function labelForCategory(cat: string) {
  const c = (cat || "").toLowerCase();
  if (c === "top") return "Top";
  if (c === "bottom") return "Bottom";
  if (c === "shoes") return "Shoes";
  if (c === "outerwear") return "Outerwear";
  if (c === "accessory") return "Accessory";
  return cat;
}

function formatOutfits(outfits: Outfit[]) {
  if (!outfits || outfits.length === 0) return "No outfits found from your closet.";

  return outfits
    .map((o, idx) => {
      const lines = o.items
        .map((it) => `• ${it.name || "(unnamed)"} (${labelForCategory(it.category)})`)
        .join("\n");
      return `Outfit ${idx + 1}:\n${lines}\nReason: ${o.reason || "—"}`;
    })
    .join("\n\n");
}

export default function Assistant() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text:
        "Tell me what you’re doing (example: “I have a meeting Thursday at 3pm”). I’ll suggest 1–3 outfits from your closet.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const didAutoSendRef = useRef(false);

  const initialPrompt = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("prompt");
    return p ? p.trim() : "";
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendPrompt(promptText: string) {
    const text = promptText.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/assistant/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });

      const data = await res.json().catch(() => ({} as any));
      if (!res.ok) throw new Error(data?.error || "Failed to get suggestions");

      const outfits: Outfit[] = Array.isArray(data?.outfits) ? data.outfits : [];

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: formatOutfits(outfits),
          outfits,
        },
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: e instanceof Error ? e.message : "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }
//Fix error
  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    await sendPrompt(text);
  }

  useEffect(() => {
    if (didAutoSendRef.current) return;
    if (!initialPrompt) return;

    didAutoSendRef.current = true;
    setInput(initialPrompt);
    sendPrompt(initialPrompt);
  }, [initialPrompt]);

  return (
    <div className="asst">
      <div className="asst-header">
        <h1>Outfit Assistant</h1>
        <p>Ask in plain English — I’ll pick outfits from your uploaded closet.</p>
      </div>

      <div className="asst-chat">
        {messages.map((msg, idx) => (
          <div key={idx} className={`asst-msg ${msg.role}`}>
            <div className="asst-bubble">
              <div className="asst-text" style={{ whiteSpace: "pre-wrap" }}>
                {msg.text}
              </div>

              {msg.role === "assistant" && msg.outfits && msg.outfits.length > 0 && (
                <div className="asst-outfits">
                  {msg.outfits.map((o) => (
                    <div key={o.id} className="asst-outfit">
                      <div className="asst-outfit-title">Outfit</div>

                      <div className="asst-outfit-items">
                        {o.items.map((it) => (
                          <div key={it.id} className="asst-item">
                            {it.image_url ? (
                              <img
                                src={
                                  it.image_url.startsWith("http")
                                    ? it.image_url
                                    : `http://localhost:3001${it.image_url}`
                                }
                                alt={it.name || "clothing item"}
                                className="asst-item-img"
                              />
                            ) : (
                              <div className="asst-item-placeholder">No image</div>
                            )}

                            <div>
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
        ))}

        {loading && (
          <div className="asst-msg assistant">
            <div className="asst-bubble">
              <div className="asst-text">Thinking…</div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="asst-inputbar">
        <input
          className="asst-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Try: "I have a meeting Thursday at 3pm"'
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
        />
        <button className="asst-send" onClick={send} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}
