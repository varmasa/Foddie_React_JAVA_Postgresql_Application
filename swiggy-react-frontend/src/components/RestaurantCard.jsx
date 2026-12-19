
import { Link } from "react-router-dom";
import { Star, Clock } from "lucide-react";

export default function RestaurantCard({ r }) {
  return (
    <Link
      to={`/restaurant/${r.id}`}
      className="restaurant-card"
    >
      <div className="restaurant-image">
        <img src={r.image} alt={r.name} />
        {r.offer && <span>{r.offer}</span>}
      </div>

      <div className="restaurant-info">
        <h3>{r.name}</h3>

        <div className="meta">
          <span className="rating">
            <Star size={14} fill="currentColor" />
            {r.rating}
          </span>

          <span>
            <Clock size={14} />
            {r.time || r.deliveryTime}
          </span>
        </div>

        <p>{r.cuisine}</p>

        <small>
          {r.area} · ₹{r.price} for two
        </small>
      </div>
    </Link>
  );
}
