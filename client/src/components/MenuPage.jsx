import { useState, useEffect, useMemo } from "react";
import { list } from "../api.js";
import { useCart, useUI } from "../cart.jsx";
import { CATEGORIES } from "../data.js";

function MenuCard({ item }) {
  const { dispatch } = useCart();
  const { flashToast } = useUI();
  const handleAdd = () => {
    dispatch({ type: "ADD", item });
    flashToast(`${item.name} added to cart`);
  };
  return (
    <div className="menu-card">
      <img src={item.img} alt={item.name} />
      <h3>{item.name}</h3>
      <div className="price">₹{item.price}</div>
      <button className="add-btn" onClick={handleAdd}>Add to Cart</button>
    </div>
  );
}

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("All");
  const categories = ["All", ...CATEGORIES];

  useEffect(() => {
    list("menu")
      .then(setMenu)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const items = useMemo(
    () => active === "All" ? menu : menu.filter(i => i.category === active),
    [active, menu]
  );

  return (
    <section className="page">
      <h2 className="page-title">Our Menu</h2>
      <p className="subtitle">Choose your favourite vegetarian items</p>
      <div className="filter-bar">
        {categories.map(c => (
          <button key={c} className={`filter-btn ${active === c ? "active" : ""}`} onClick={() => setActive(c)}>{c}</button>
        ))}
      </div>
      {loading && <p className="subtitle">Loading menu…</p>}
      {error && <p className="err">Could not load menu: {error}</p>}
      <div className="menu-grid">
        {items.map(i => <MenuCard key={i._id} item={i} />)}
      </div>
      {!loading && !error && items.length === 0 && <p className="subtitle">No items in this category yet.</p>}
    </section>
  );
}
