import Icon from "./Icon.jsx";
import Reviews from "./Reviews.jsx";

export function FeatureCard({ icon, title, desc }) {
  return (
    <div className="feature-card">
      <Icon name={icon} size={40} />
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

export default function Home({ setPage }) {
  return (
    <section className="page">
      <div className="hero">
        <div className="hero-content">
          <div className="hero-tagline">Bright Taste • Pure Veg • Fresh Vibes</div>
          <h1>BrewAndBean</h1>
          <p>Surat ka apna aesthetic veg café – jahan music, lights aur taste ek hi place par milte hain.</p>
          <div className="hero-buttons">
            <button className="btn" onClick={() => setPage("menu")}>Order Now</button>
            <button className="btn secondary" onClick={() => setPage("reservation")}>Book a Table</button>
          </div>
        </div>
        <div className="hero-visual">
          <img src="https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Cafe" />
          <div className="hero-badge">Pure Veg • Live Music • Cozy Ambience</div>
        </div>
      </div>
      <div className="featured">
        <h2>Why BrewAndBean?</h2>
        <div className="feature-grid">
          <FeatureCard icon="music" title="Music Mood" desc="Enjoy a calm cafe vibe with fresh sounds and cozy ambience." />
          <FeatureCard icon="vegetarian" title="Pure Veg" desc="Only vegetarian dishes, made fresh and served beautifully." />
          <FeatureCard icon="fast"  title="Fast Order" desc="Select items quickly and send them to your cart in one tap." />
          <FeatureCard icon="menu"  title="Fresh Menu" desc="Pizza, pasta, burger, fries, drinks and desserts all in one place." />
        </div>
      </div>
      <Reviews />
    </section>
  );
}
