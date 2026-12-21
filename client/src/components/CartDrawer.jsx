import { useState, useRef } from "react";
import { useCart, useUI } from "../cart.jsx";
import PaymentStep from "./PaymentStep.jsx";
import ThankYouStep from "./ThankYou.jsx";
import Icon from "./Icon.jsx";

export function CartBar() {
  const { count, total } = useCart();
  const { drawerOpen, openDrawer } = useUI();
  if (!count || drawerOpen) return null;
  return (
    <div className="cart-bar" onClick={() => openDrawer("cart")}>
      <div className="cbar-left">
        <span className="cbar-count">{count} item{count > 1 ? "s" : ""} added</span>
        <span className="cbar-total">₹{total}</span>
      </div>
      <button className="cbar-btn" onClick={(e) => { e.stopPropagation(); openDrawer("cart"); }}>View Cart</button>
    </div>
  );
}

export function Toast() {
  const { toast } = useUI();
  if (!toast) return null;
  return <div className="toast">{toast}</div>;
}

function CartStep() {
  const { items, dispatch, total } = useCart();
  const { setStep, closeDrawer } = useUI();
  if (!items.length) {
    return (
      <div className="drawer-empty">
        <p>Your cart is empty. Add items from the menu to get started.</p>
        <button className="btn" style={{ marginTop: 14 }} onClick={closeDrawer}>Browse Menu</button>
      </div>
    );
  }
  return (
    <>
      {items.map(i => (
        <div key={i._id} className="cart-item">
          <img src={i.img} alt={i.name} />
          <div className="cart-info">
            <h4>{i.name}</h4>
            <div>₹{i.price} × {i.qty} = ₹{i.price * i.qty}</div>
            <div className="qty-row">
              <button onClick={() => dispatch({ type: "DEC", id: i._id })}>-</button>
              <span>{i.qty}</span>
              <button onClick={() => dispatch({ type: "INC", id: i._id })}>+</button>
              <button className="remove" onClick={() => dispatch({ type: "REMOVE", id: i._id })}>Remove</button>
            </div>
          </div>
        </div>
      ))}
      <div className="cart-total">Total: ₹{total}</div>
      <div className="drawer-footer" style={{ position: "static", border: "none", padding: 0 }}>
        <button className="btn" onClick={() => setStep("service")}>Proceed to Checkout</button>
      </div>
    </>
  );
}

const SERVICES = [
  { id: "Dine In", icon: "dine-in", desc: "Enjoy your meal at our cafe." },
  { id: "Parcel",  icon: "parcel",  desc: "Get your order packed to go." }
];

function ServiceStep() {
  const { dispatch } = useCart();
  const { setStep } = useUI();

  const [service, setService] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const nameRef = useRef(null);

  const submit = () => {
    if (!service) return setError("Please select Dine In or Parcel");
    if (!name.trim()) { setError("Enter your name"); nameRef.current && nameRef.current.focus(); return; }
    if (!/^\d{10}$/.test(mobile)) return setError("Enter valid 10-digit mobile number");
    dispatch({ type: "SET_CUSTOMER", data: { name, mobile, service } });
    setStep("payment");
  };

  return (
    <>
      <p className="subtitle">Choose your service type</p>
      <div className="service-grid">
        {SERVICES.map(s => (
          <div key={s.id} className={`service-card ${service === s.id ? "sel" : ""}`} onClick={() => setService(s.id)}>
            <Icon name={s.icon} size={44} />
            <h3>{s.id}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>
      <div className="details-box">
        <h4>Customer Details</h4>
        <div className="details-row">
          <div className="field">
            <label>Full Name *</label>
            <input ref={nameRef} value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" />
          </div>
          <div className="field">
            <label>Mobile Number *</label>
            <input
              value={mobile}
              onChange={e => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile number"
              type="tel"
              inputMode="numeric"
              maxLength={10}
            />
          </div>
        </div>
        {error && <p className="err">{error}</p>}
      </div>
      <div className="drawer-footer" style={{ position: "static", border: "none", padding: "20px 0 0" }}>
        <button className="btn secondary" onClick={() => setStep("cart")}>Back</button>
        <button className="btn" onClick={submit}>Continue to Payment</button>
      </div>
    </>
  );
}

const stepTitles = { cart: "Your Cart", service: "Dining or Parcel", payment: "Payment", thankyou: "Order Placed" };
const stepOrder = ["cart", "service", "payment", "thankyou"];

export default function CartDrawer() {
  const { drawerOpen, step, closeDrawer } = useUI();
  const { count } = useCart();
  if (!drawerOpen) return null;
  const idx = stepOrder.indexOf(step);
  return (
    <div className="drawer-overlay" onClick={closeDrawer}>
      <div className="drawer-sheet" onClick={e => e.stopPropagation()}>
        <div className="drawer-handle"></div>
        <div className="drawer-head">
          <h3>{stepTitles[step]}{step === "cart" && count > 0 ? ` (${count})` : ""}</h3>
          <button className="drawer-close" onClick={closeDrawer}>✕</button>
        </div>
        {step !== "thankyou" && (
          <div className="step-dots">
            {stepOrder.slice(0, 3).map((s, i) => <span key={s} className={i <= idx ? "on" : ""}></span>)}
          </div>
        )}
        <div className="drawer-body">
          {step === "cart" && <CartStep />}
          {step === "service" && <ServiceStep />}
          {step === "payment" && <PaymentStep />}
          {step === "thankyou" && <ThankYouStep />}
        </div>
      </div>
    </div>
  );
}
