
import { useState } from "react";
import { MapPin, Search, X, Check } from "lucide-react";
import { useLocation } from "../state/LocationContext";

const cities = [
  "Kolkata",
  "Hyderabad",
  "Bengaluru",
  "Chennai",
  "Pune",
  "Indore",
  "Mumbai",
  "Delhi",
  "Vizag",
  "Rajasthan"
];

export default function LocationSelector() {
  const { location, setLocation } = useLocation();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredCities = cities.filter(city =>
    city.toLowerCase().includes(search.toLowerCase())
  );

  const selectCity = city => {
    setLocation({
      city,
      area: city,
      latitude: null,
      longitude: null
    });

    setOpen(false);
    setSearch("");
  };

  return (
    <>
      <button
        className="location-button"
        onClick={() => setOpen(true)}
      >
        <MapPin size={20} />

        <span>
          <b>Deliver to</b>
          <small>{location.city}</small>
        </span>
      </button>

      {open && (
        <div className="location-overlay">

          <div className="location-modal">

            <button
              className="close-location"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>

            <h2>Select your city</h2>

            <p>Choose your delivery location.</p>

            <div className="location-search">
              <Search />

              <input
                placeholder="Search city..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                autoFocus
              />
            </div>

            {filteredCities.map(city => (

              <button
                className="location-option"
                key={city}
                onClick={() => selectCity(city)}
              >
                <MapPin size={18} />

                <span>{city}</span>

                {location.city === city && (
                  <Check color="green" />
                )}

              </button>

            ))}

            {filteredCities.length === 0 && (
              <p>No cities found.</p>
            )}

          </div>

        </div>
      )}
    </>
  );
}
