import { FeatureCard } from "./Home.jsx";
import { cafeInfo, hoursData, cafeFeatures } from "../data.js";

const quickFacts = [
  { value: "100%", label: "Pure Veg" },
  { value: "7", label: "Days a Week" },
  { value: "40+", label: "Dishes" },
  { value: "2", label: "Floors + Rooftop" }
];

export default function AboutUs() {
  return (
    <section className="page">
      <h2 className="page-title">About BrewAndBean</h2>
      <p className="subtitle">{cafeInfo.ambience}</p>

      <div className="about-split">
        <div className="about-story">
          <h3>Our Story</h3>
          <p>
            BrewAndBean started with one simple idea — a pure vegetarian place in Surat
            where the food, the music and the lighting all feel right at the same time. Every dish
            on our menu is prepared fresh after you order it.
          </p>
          <p>
            Mornings are quiet and good for work or study. Evenings bring fairy lights, live
            acoustic music on weekends and a rooftop that stays busy till closing. Whether you are
            here for a quick coffee, a full meal with family, or a birthday with fifteen friends,
            there is a table for it.
          </p>
          <div className="fact-row">
            {quickFacts.map(f => (
              <div key={f.label} className="fact">
                <div className="fact-value">{f.value}</div>
                <div className="fact-label">{f.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="about-visual">
          <img src="https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Inside the cafe" />
          <div className="hero-badge">Cozy indoor • Breezy rooftop</div>
        </div>
      </div>

      <h3 className="about-heading">What We Offer</h3>
      <div className="feature-grid">
        {cafeFeatures.map(f => <FeatureCard key={f.title} icon={f.icon} title={f.title} desc={f.desc} />)}
      </div>

      <div className="about-columns">
        <div>
          <h3 className="about-heading">Opening Hours</h3>
          <table className="hours-table">
            <tbody>
              {hoursData.map(([d, t]) => (
                <tr key={d}><td>{d}</td><td>{t}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h3 className="about-heading">Contact &amp; Location</h3>
          <div className="contact-box">
            <p><strong>Address:</strong> {cafeInfo.address}</p>
            <p><strong>Phone:</strong> <a href={"tel:" + cafeInfo.phone.replace(/\s/g, "")}>{cafeInfo.phone}</a></p>
            <p><strong>Email:</strong> <a href={"mailto:" + cafeInfo.email}>{cafeInfo.email}</a></p>
            <p><strong>Timing:</strong> {cafeInfo.timing}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
