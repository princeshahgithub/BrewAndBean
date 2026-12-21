import { useState, useEffect } from "react";
import { list } from "../api.js";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    list("reviews")
      .then(setReviews)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const average = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="featured">
      <h2>What Our Guests Say</h2>

      {reviews.length > 0 && (
        <div className="rating-summary">
          <div className="rating-big">{average}</div>
          <div>
            <div className="star-row small">
              {[1, 2, 3, 4, 5].map(n => (
                <span key={n} className={`star ${n <= Math.round(average) ? "on" : ""}`}>★</span>
              ))}
            </div>
            <div className="section-sub" style={{ margin: 0 }}>
              Based on {reviews.length} review{reviews.length > 1 ? "s" : ""}
            </div>
          </div>
        </div>
      )}

      {loading && <p className="subtitle">Loading reviews…</p>}
      {error && <p className="err">{error}</p>}
      {!loading && !error && reviews.length === 0 && (
        <p className="subtitle">No reviews yet. Place an order and be the first to review us!</p>
      )}

      <div className="review-grid">
        {reviews.slice(0, 6).map(r => (
          <div key={r._id} className="review-card">
            <div className="star-row small">
              {[1, 2, 3, 4, 5].map(n => (
                <span key={n} className={`star ${n <= r.rating ? "on" : ""}`}>★</span>
              ))}
            </div>
            <p className="review-text">{r.comment || "No comment left."}</p>
            <div className="review-by">
              — {r.customerName}
              {r.createdAt && <span> · {new Date(r.createdAt).toLocaleDateString()}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
