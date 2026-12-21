import { useState } from "react";
import { create } from "../api.js";
import { cafeInfo } from "../data.js";
import Icon from "./Icon.jsx";

export default function ReservationModal({ option, onClose, onConfirm }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const today = new Date().toISOString().slice(0, 10);
  const bulkOffer = Number(guests) >= 10;

  const submit = () => {
    if (!name.trim()) return setError("Enter your name");
    if (!/^\d{10}$/.test(mobile)) return setError("Enter a valid 10-digit mobile number");
    if (!date) return setError("Select a reservation date");
    if (!time) return setError("Select a reservation time");
    if (!guests || Number(guests) < 1) return setError("Enter number of guests");
    setError("");
    setSaving(true);
    create("reservations", {
      optionId: option.id,
      optionName: option.name,
      name, mobile, date, time,
      guests: Number(guests)
    })
      .then(saved => { onConfirm(saved); setDone(saved); })
      .catch(e => setError(e.message))
      .finally(() => setSaving(false));
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-sheet" onClick={e => e.stopPropagation()}>
        <div className="drawer-handle"></div>
        <div className="drawer-head">
          <h3>{done ? "Reservation Confirmed" : option.name}</h3>
          <button className="drawer-close" onClick={onClose}>✕</button>
        </div>
        <div className="res-modal-body">
          {done ? (
            <div className="thanks" style={{ boxShadow: "none", margin: 0, padding: "10px 0 0" }}>
              <Icon name="success" size={56} />
              <h1>You're all set!</h1>
              <p>Your table has been reserved.</p>
              <p>Booking ID: <span className="order-tag">{done._id}</span></p>
              <p>{option.name} · {done.date} · {done.time} · {done.guests} guests</p>
              <button className="btn" style={{ marginTop: 18 }} onClick={onClose}>Done</button>
            </div>
          ) : (
            <>
              <img className="res-modal-img" src={option.img} alt={option.name} />
              <p>{option.desc}</p>
              <p style={{ margin: "10px 0", fontWeight: 700 }}>Seating Capacity: {option.capacity}</p>
              <ul className="res-detail-list">
                {option.features.map(f => <li key={f}>{f}</li>)}
              </ul>

              <div className="details-box" style={{ boxShadow: "none", padding: 0, background: "transparent" }}>
                <h4>About BrewAndBean</h4>
                <p style={{ color: "#5a4a35", margin: "6px 0" }}>{cafeInfo.ambience}</p>
                <p><strong>Address:</strong> {cafeInfo.address}</p>
                <p><strong>Timing:</strong> {cafeInfo.timing}</p>
                <p><strong>Phone:</strong> {cafeInfo.phone}</p>
              </div>

              <h4 style={{ marginTop: 22, marginBottom: 10 }}>Book This Table</h4>
              <div className="details-row">
                <div className="field">
                  <label>Full Name *</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" />
                </div>
                <div className="field">
                  <label>Mobile Number *</label>
                  <input value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" inputMode="numeric" maxLength={10} />
                </div>
                <div className="field">
                  <label>Date *</label>
                  <input type="date" min={today} value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div className="field">
                  <label>Time *</label>
                  <input type="time" value={time} onChange={e => setTime(e.target.value)} />
                </div>
                <div className="field">
                  <label>Guests *</label>
                  <input type="number" min="1" max="20" value={guests} onChange={e => setGuests(e.target.value.replace(/\D/g, "").slice(0, 2))} />
                </div>
              </div>
              {bulkOffer && (
                <div className="offer-banner">
                  You qualify for our Bulk Booking Offer — 15% off your food bill for 10+ guests. Mention it at the counter.
                </div>
              )}
              {error && <p className="err">{error}</p>}
              <div className="drawer-footer" style={{ position: "static", border: "none", padding: "20px 0 0" }}>
                <button className="btn secondary" onClick={onClose}>Cancel</button>
                <button className="btn" disabled={saving} onClick={submit}>{saving ? "Booking…" : "Reserve Now"}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
