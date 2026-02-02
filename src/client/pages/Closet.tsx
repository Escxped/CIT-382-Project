import { useEffect, useState } from "react";
import "./closet.css";

type ClothingItem = {
  id: number;
  name: string | null;
  image_url: string | null;
  category: string;
  primary_color: string | null;
  formality: string | null;
};

export default function Closet() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState("top");
  const [color, setColor] = useState("");
  const [formality, setFormality] = useState("casual");

  async function loadClothes() {
    try {
      const res = await fetch("/api/clothes");
      const text = await res.text();
      const data = text ? JSON.parse(text) : [];

      if (!res.ok) throw new Error("Failed to load closet");
      setItems(data);
    } catch {
      setError("Failed to load closet");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClothes();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const res = await fetch("/api/clothes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          image_url: imageUrl,
          category,
          primary_color: color,
          formality,
        }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok) throw new Error(data?.error || "Failed to add item");

      setName("");
      setImageUrl("");
      setColor("");
      setCategory("top");
      setFormality("casual");

      await loadClothes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item");
    }
  }

  async function handleDelete(id: number) {
    setError(null);

    try {
      const res = await fetch(`/api/clothes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete item");
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item");
    }
  }

  if (loading) return <div className="closet-page">Loading closet...</div>;

  return (
    <div className="closet-page">
      <h1 className="closet-title">My Closet</h1>

      <form className="closet-form" onSubmit={handleAdd}>
        <div className="closet-form-title">Add Item</div>

        <div className="closet-form-row">
          <input
            className="closet-input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            className="closet-input"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />

          <select
            className="closet-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
            <option value="shoes">Shoes</option>
            <option value="outerwear">Outerwear</option>
            <option value="accessory">Accessory</option>
          </select>

          <input
            className="closet-input"
            placeholder="Color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />

          <select
            className="closet-select"
            value={formality}
            onChange={(e) => setFormality(e.target.value)}
          >
            <option value="casual">Casual</option>
            <option value="business">Business</option>
            <option value="formal">Formal</option>
          </select>

          <button className="closet-btn" type="submit">
            Add
          </button>
        </div>

        {error && <div className="closet-error">{error}</div>}
      </form>

      {items.length === 0 ? (
        <p>No clothes yet. Add some!</p>
      ) : (
        <div className="closet-grid">
          {items.map((item) => (
            <div key={item.id} className="closet-card">
              {item.image_url && (
                <img
                  className="closet-img"
                  src={item.image_url}
                  alt={item.name || "clothing item"}
                />
              )}

              <div className="closet-card-body">
                <h3 className="closet-name">{item.name || "Unnamed"}</h3>

                <div className="closet-meta">
                  <span className="closet-pill">{item.category}</span>
                  {item.primary_color && (
                    <span className="closet-pill">{item.primary_color}</span>
                  )}
                  {item.formality && (
                    <span className="closet-pill">{item.formality}</span>
                  )}
                </div>

                <button
                  className="closet-delete"
                  onClick={() => handleDelete(item.id)}
                  type="button"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
