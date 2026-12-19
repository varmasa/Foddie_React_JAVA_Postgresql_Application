import { useMemo, useState } from "react";
import { Search, MapPin, LocateFixed, X } from "lucide-react";
import { restaurants as allRestaurants } from "../data";
import { useLocation } from "../state/LocationContext";
import RestaurantCard from "../components/RestaurantCard";

// Approximate coordinates for the existing Foodie restaurant locations.
// These are locality-level coordinates, not verified storefront coordinates.
const restaurantCoordinates = {
  "6 Ballygunge Place": [22.5285, 88.3652],
  Arsalan: [22.5394, 88.3658],
  Aminia: [22.5726, 88.3530],
  Paradise: [17.4399, 78.4983],
  Bawarchi: [17.4065, 78.4867],
  "Shah Ghouse": [17.3998, 78.4138],
  "Meghana Foods": [12.9784, 77.6408],
  Truffles: [12.9345, 77.6113],
  Nagarjuna: [12.9716, 77.6012],
  "Murugan Idli Shop": [13.0418, 80.2341],
  Sangeetha: [13.0850, 80.2101],
  Buhari: [13.0604, 80.2506],
  Vaishali: [18.5196, 73.8413],
  "Marz-O-Rin": [18.5167, 73.8567],
  "SP Biryani": [18.5074, 73.8077],
  "Johny Hot Dog": [22.7196, 75.8577],
  "Nafees Restaurant": [22.7196, 75.8839],
  Shreemaya: [22.7179, 75.8714],
  "The Bombay Canteen": [19.0025, 72.8302],
  "Leopold Cafe": [18.9220, 72.8322],
  "Punjab Sweet House": [19.0607, 72.8362],
  "Karim's": [28.6506, 77.2334],
  "Saravana Bhavan": [28.6315, 77.2167],
  "Haldiram's": [28.6562, 77.2300],
  Dharani: [17.7286, 83.3058],
  "Sri Sairam Parlour": [17.7286, 83.3058],
  "Alpha Hotel": [17.7126, 83.3036],
  "Rawat Mishtan Bhandar": [26.9196, 75.8011],
  "LMB Restaurant": [26.9239, 75.8267],
  "Handi Restaurant": [26.9124, 75.7873],
};

function distanceInKm(from, to) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [nearbyMode, setNearbyMode] = useState(false);
  const [userCoordinates, setUserCoordinates] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [nearbyLocationLabel, setNearbyLocationLabel] = useState("");

  const { location } = useLocation();
  const restaurants = allRestaurants;

  const getNearbyRestaurants = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location detection.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = [position.coords.latitude, position.coords.longitude];
        setUserCoordinates(coords);
        setNearbyMode(true);
        setLocating(false);

        setNearbyLocationLabel("your current location");
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Location permission was denied. Allow location access in your browser and try again.");
        } else if (error.code === error.TIMEOUT) {
          setLocationError("Location request timed out. Please try again.");
        } else {
          setLocationError("Unable to detect your location. Please try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const filteredRestaurants = useMemo(() => {
    const matching = (restaurants || []).filter((restaurant) =>
      `${restaurant.name} ${restaurant.cuisine || ""} ${restaurant.area || ""}`
        .toLowerCase()
        .includes(query.toLowerCase().trim())
    );

    if (nearbyMode && userCoordinates) {
      return matching
        .map((restaurant) => {
          const coordinates = restaurantCoordinates[restaurant.name];
          return {
            ...restaurant,
            distanceKm: coordinates
              ? distanceInKm(userCoordinates, coordinates)
              : null,
          };
        })
        .filter((restaurant) => restaurant.distanceKm !== null)
        .sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return matching.filter((restaurant) => restaurant.city === location.city);
  }, [restaurants, query, nearbyMode, userCoordinates, location.city]);

  return (
    <main className="container">
      <section className="hero">
        <div>
          <p className="eyebrow">GOOD FOOD. GOOD MOOD.</p>
          <h1>
            Discover the best
            <br />
            food near you.
          </h1>
          <p>
            {nearbyMode
              ? `Restaurants nearest to ${nearbyLocationLabel || "your current location"}.`
              : `Explore delicious food in ${location.city}.`}
          </p>

          <div className="hero-search">
            <Search />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search restaurants or cuisines"
            />
          </div>

          <div className="nearby-actions">
            {!nearbyMode ? (
              <button
                type="button"
                className="primary nearby-location-button"
                onClick={getNearbyRestaurants}
                disabled={locating}
              >
                <LocateFixed size={17} />
                {locating ? "Detecting your location..." : "Find restaurants near me"}
              </button>
            ) : (
              <button
                type="button"
                className="nearby-reset-button"
                onClick={() => {
                  setNearbyMode(false);
                  setQuery("");
                  setLocationError("");
                }}
              >
                <X size={16} />
                Back to {location.city} restaurants
              </button>
            )}
          </div>

          {locationError && (
            <p className="error-message" role="alert">{locationError}</p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {nearbyMode ? "SORTED BY DISTANCE" : "EXPLORE LOCAL FOOD"}
            </p>
            <h2>
              {nearbyMode
                ? "Restaurants near you"
                : `Restaurants in ${location.city}`}
            </h2>
            {nearbyMode && userCoordinates && (
              <small className="nearby-caption">
                <MapPin size={13} /> Nearest first · Approximate straight-line distance
              </small>
            )}
          </div>
          <span>{filteredRestaurants.length} restaurants</span>
        </div>

        {filteredRestaurants.length > 0 && (
          <div className="restaurant-grid">
            {filteredRestaurants.map((restaurant) => (
              <div className="nearby-restaurant-wrapper" key={restaurant.id}>
                <RestaurantCard r={restaurant} />
                {nearbyMode && (
                  <p className="restaurant-distance">
                    <MapPin size={14} /> {restaurant.distanceKm.toFixed(1)} km away
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {filteredRestaurants.length === 0 && (
          <p>
            {nearbyMode
              ? "No restaurants with location coordinates were found."
              : "No restaurants found."}
          </p>
        )}
      </section>

      <style>{`
        .nearby-actions { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 10px; }
        .nearby-location-button, .nearby-reset-button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; }
        .nearby-location-button:disabled { opacity: .65; cursor: wait; }
        .nearby-reset-button { border: 1px solid #ddd; background: white; color: #333; border-radius: 8px; padding: 11px 15px; font-weight: 600; }
        .nearby-caption { display: inline-flex; align-items: center; gap: 5px; color: #777; margin-top: 7px; }
        .nearby-restaurant-wrapper { min-width: 0; }
        .restaurant-distance { display: flex; align-items: center; gap: 5px; margin: 8px 3px 0; color: #16834a; font-size: 13px; font-weight: 600; }
        @media (max-width: 600px) { .nearby-location-button, .nearby-reset-button { width: 100%; } }
      `}</style>
    </main>
  );
}
