
import { useEffect, useState } from "react";
import { restaurants as restaurantData } from "../data";
import { useLocation } from "../state/LocationContext";

export function useRestaurants() {

  const { location } = useLocation();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {

    setLoading(true);

    const timer = setTimeout(() => {

      const filtered = restaurantData.filter(
        restaurant =>
          restaurant.city.toLowerCase() ===
          location.city.toLowerCase()
      );

      setRestaurants(filtered);
      setLoading(false);

    }, 300);

    return () => clearTimeout(timer);

  }, [location.city]);

  return {
    restaurants,
    loading,
    error: ""
  };
}