import { useEffect, useRef, useState } from "react";
import "./assistant.css";

type Outfit = {
  id: string;
  title: string;
  items: Array<{
    id: number;
    name: string | null;
    category: string;
    primary_color: string | null;
    formality: string | null;
    image_url: string | null;
  }>;
  reasoning: string;
};

type Msg =
  | { role: "assistant"; text: string; outfits?: Outfit[] }
  | { role: "user"; text: string };

export default function Assistant() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text:
        "Tell me what you’re doing (example: “I have a meeting Thursday at 3pm”). I’ll suggest 1–3 outfits from your closet."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/suggest-outfits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Failed to get suggestions");

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data?.message || "Here are a few outfit ideas:",
          outfits: data?.outfits || []
        }
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: e instanceof Error ? e.message : "Something went wrong."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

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
              <div className="asst-text">{msg.text}</div>

              {msg.role === "assistant" && msg.outfits && msg.outfits.length > 0 && (
                <div className="asst-outfits">
                  {msg.outfits.map((o) => (
                    <div key={o.id} className="asst-outfit">
                      <div className="asst-outfit-title">{o.title}</div>
                      <div className="asst-outfit-items">
                        {o.items.map((it) => (
                          <div key={it.id} className="asst-item">
                            <div className="asst-item-name">
                              {it.name || "(unnamed)"} • {it.category}
                            </div>
                            <div className="asst-item-meta">
                              {it.primary_color || "color?"} • {it.formality || "any"}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="asst-reason">{o.reasoning}</div>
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
