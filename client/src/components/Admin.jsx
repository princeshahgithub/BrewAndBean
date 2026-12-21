import { useState, useEffect } from "react";
import { list, create, update, remove, getAdminPassword, setAdminPassword, clearAdminPassword } from "../api.js";

import { CATEGORIES } from "../data.js";

const EMPTY = { name: "", price: "", category: "Pizza", img: "" };

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const reload = () =>
    Promise.all([list("menu"), list("orders"), list("reviews")])
      .then(([m, o, r]) => { setMenu(m); setOrders(o); setReviews(r); setAuthed(true); setError(""); })
      .catch(e => {
        setError(e.message);
        if (/Admin login/.test(e.message)) { clearAdminPassword(); setAuthed(false); }
      });

  useEffect(() => { if (getAdminPassword()) reload(); }, []);

  const login = () => {
    if (!password) return setError("Enter the admin password");
    setAdminPassword(password);
    setPassword("");
    reload();
  };

  const logout = () => { clearAdminPassword(); setAuthed(false); setMenu([]); setOrders([]); setReviews([]); };

  if (!authed) {
    return (
      <section className="page">
        <h2 className="page-title">Admin Login</h2>
        <p className="subtitle">Staff only. There is no default password; set ADMIN_PASSWORD on the server.</p>
        <div className="details-box" style={{ maxWidth: 380 }}>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && login()}
              placeholder="Enter admin password"
            />
          </div>
          {error && <p className="err">{error}</p>}
          <button className="btn" style={{ marginTop: 16, width: "100%" }} onClick={login}>Login</button>
        </div>
      </section>
    );
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const reset = () => { setForm(EMPTY); setEditingId(null); };

  const save = () => {
    if (!form.name.trim()) return setError("Enter an item name");
    if (!(Number(form.price) > 0)) return setError("Enter a price greater than 0");
    setError("");
    const doc = { name: form.name.trim(), price: Number(form.price), category: form.category, img: form.img.trim() };
    const action = editingId ? update("menu", editingId, doc) : create("menu", doc);
    action
      .then(() => {
        setMsg(editingId ? "Item updated" : "Item added");
        reset();
        list("menu").then(setMenu);
      })
      .catch(e => setError(e.message));
  };

  const edit = (item) => {
    setEditingId(item._id);
    setForm({ name: item.name, price: item.price, category: item.category, img: item.img || "" });
    window.scrollTo(0, 0);
  };

  const delOrder = (order) => {
    if (!window.confirm(`Delete the order from ${order.customer?.name}?`)) return;
    remove("orders", order._id)
      .then(() => setOrders(prev => prev.filter(o => o._id !== order._id)))
      .catch(e => setError(e.message));
  };

  const del = (item) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
    remove("menu", item._id)
      .then(() => { setMsg("Item deleted"); setMenu(prev => prev.filter(m => m._id !== item._id)); })
      .catch(e => setError(e.message));
  };

  return (
    <section className="page">
      <div className="admin-head">
        <div>
          <h2 className="page-title">Admin Panel</h2>
          <p className="subtitle">Add, edit and delete menu items. View orders and customer reviews.</p>
        </div>
        <button className="mini-btn" onClick={logout}>Logout</button>
      </div>

      <div className="details-box" style={{ marginBottom: 30 }}>
        <h4>{editingId ? "Edit Menu Item" : "Add Menu Item"}</h4>
        <div className="details-row">
          <div className="field">
            <label>Name *</label>
            <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Cheese Garlic Bread" />
          </div>
          <div className="field">
            <label>Price (₹) *</label>
            <input type="number" min="1" value={form.price} onChange={e => set("price", e.target.value)} placeholder="200" />
          </div>
          <div className="field">
            <label>Category *</label>
            <select value={form.category} onChange={e => set("category", e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Image URL</label>
            <input value={form.img} onChange={e => set("img", e.target.value)} placeholder="https://..." />
          </div>
        </div>
        {error && <p className="err">{error}</p>}
        {msg && !error && <p className="ok-msg">{msg}</p>}
        <div className="drawer-footer" style={{ position: "static", border: "none", padding: "18px 0 0" }}>
          {editingId && <button className="btn secondary" onClick={reset}>Cancel Edit</button>}
          <button className="btn" onClick={save}>{editingId ? "Update Item" : "Add Item"}</button>
        </div>
      </div>

      <h3 style={{ marginBottom: 12 }}>Menu Items ({menu.length})</h3>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {menu.map(m => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.category}</td>
                <td>₹{m.price}</td>
                <td>
                  <button className="mini-btn" onClick={() => edit(m)}>Edit</button>
                  <button className="mini-btn danger" onClick={() => del(m)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 style={{ margin: "34px 0 12px" }}>Orders ({orders.length})</h3>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Date</th><th>Customer</th><th>Type</th><th>Items</th><th>Total</th><th>Payment</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id}>
                <td>{new Date(o.createdAt).toLocaleString()}</td>
                <td>{o.customer?.name} ({o.customer?.mobile})</td>
                <td>{o.customer?.service}</td>
                <td>{(o.items || []).map(i => `${i.name} x${i.qty}`).join(", ")}</td>
                <td>₹{o.grand}</td>
                <td>{o.paymentMethod} ({o.paymentStatus || "Unverified"})</td>
                <td><button className="mini-btn danger" onClick={() => delOrder(o)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="subtitle">No orders yet.</p>}
      </div>

      <h3 style={{ margin: "34px 0 12px" }}>Reviews ({reviews.length})</h3>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Date</th><th>Customer</th><th>Rating</th><th>Comment</th></tr>
          </thead>
          <tbody>
            {reviews.map(r => (
              <tr key={r._id}>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                <td>{r.customerName}</td>
                <td>{"★".repeat(r.rating)}</td>
                <td>{r.comment || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {reviews.length === 0 && <p className="subtitle">No reviews yet.</p>}
      </div>
    </section>
  );
}
