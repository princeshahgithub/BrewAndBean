import { useCart, useUI } from "../cart.jsx";
import Icon from "./Icon.jsx";

export default function Navbar({ page, setPage }) {
  const { count } = useCart();
  const { openDrawer } = useUI();

  const links = ["home", "menu", "reservation", "about"];
  const labels = { home: "Home", menu: "Menu", reservation: "Reservation", about: "About Us" };

  return (
    <nav className="navbar">
      <div className="logo" onClick={() => setPage("home")}>
        <Icon name="logo" size={80} /> BrewAndBean
      </div>
      <div className="nav-links">
        {links.map(l => (
          <button key={l} className={page === l ? "active" : ""} onClick={() => setPage(l)}>
            {labels[l]}
          </button>
        ))}
        <button onClick={() => openDrawer("cart")}>
          Cart{count > 0 && <span className="badge">{count}</span>}
        </button>
      </div>
    </nav>
  );
}
