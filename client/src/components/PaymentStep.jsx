import { useState } from "react";
import { useCart, useUI } from "../cart.jsx";
import { create } from "../api.js";
import { CAFE_UPI_ID, billBreakdown } from "../data.js";
import Icon from "./Icon.jsx";

const METHODS = [
  { id: "UPI",  icon: "upi",  name: "UPI",  sub: "GPay / PhonePe / Paytm" },
  { id: "Card", icon: "card", name: "Card", sub: "Swipe at the counter" },
  { id: "Cash", icon: "cash", name: "Cash", sub: "Pay at the counter" }
];

export default function PaymentStep() {
  const { items, total, customer, dispatch } = useCart();
  const { setStep, setOrder } = useUI();
  const [pay, setPay] = useState("UPI");
  const [placing, setPlacing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const { subtotal, tax, grand } = billBreakdown(total);

  const copyUpi = () => {
    navigator.clipboard.writeText(CAFE_UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const placeOrder = () => {
    if (placing) return;
    setPlacing(true);
    create("orders", {
      items: items.map(i => ({ menuId: i._id, qty: i.qty })),
      customer: { name: customer.name, mobile: customer.mobile, service: customer.service },
      paymentMethod: pay
    })
      .then(saved => {
        setOrder(saved);
        dispatch({ type: "CLEAR" });
        setStep("thankyou");
      })
      .catch(e => { setError(e.message); setPlacing(false); });
  };

  return (
    <>
      <div className="payment-box" style={{ boxShadow: "none", padding: 0 }}>
        <div className="amt">Total: ₹{grand}</div>
        <div className="service-info" style={{ marginBottom: 6 }}>
          Subtotal: ₹{subtotal} &nbsp;•&nbsp; GST (5%): ₹{tax}
        </div>
        <div className="service-info">
          Service Type: {customer.service || "-"}<br />
          Customer: {customer.name || "-"} ({customer.mobile || "-"})
        </div>

        <div className="pay-methods">
          {METHODS.map(m => (
            <div
              key={m.id}
              className={`pay-method-card ${pay === m.id ? "sel" : ""}`}
              onClick={() => setPay(m.id)}
            >
              <Icon name={m.icon} size={30} />
              <div className="pm-name">{m.name}</div>
              <div className="pm-sub">{m.sub}</div>
            </div>
          ))}
        </div>

        {pay === "UPI" && (
          <div className="qr-box">
            {CAFE_UPI_ID ? (
              <>
                <p style={{ fontWeight: 700 }}>Pay ₹{grand} by UPI</p>
                <div className="upi-id-row">
                  <span>{CAFE_UPI_ID}</span>
                  <button className={`copy-btn ${copied ? "done" : ""}`} onClick={copyUpi}>{copied ? "Copied" : "Copy"}</button>
                </div>
                <p style={{ fontSize: ".8rem", color: "#7a6a55", marginTop: 10 }}>
                  Copy the UPI ID and pay in your UPI app. Payment is recorded as unverified until staff confirm it.
                </p>
              </>
            ) : (
              <p>UPI is not configured. Choose Card or Cash at the counter.</p>
            )}
          </div>
        )}

        {pay !== "UPI" && (
          <div className="cash-box">
            <Icon name={pay === "Card" ? "card" : "cash"} size={40} />
            <p>
              {pay === "Card"
                ? "Pay by card at the counter (Dine In) or to the delivery staff (Parcel)."
                : "Pay in cash at the counter (Dine In) or to the delivery staff (Parcel)."}
            </p>
          </div>
        )}

        {error && <p className="err">Order could not be saved: {error}</p>}
      </div>
      <div className="drawer-footer" style={{ position: "static", border: "none", padding: "20px 0 0" }}>
        <button className="btn secondary" onClick={() => setStep("service")}>Back</button>
        <button className="btn" disabled={placing} onClick={placeOrder}>
          {placing ? "Placing…" : "Place Order"}
        </button>
      </div>
    </>
  );
}
