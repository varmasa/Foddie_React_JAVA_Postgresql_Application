import { createContext, useContext, useEffect, useState } from "react";

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [location, setLocation] = useState(() => {
    return JSON.parse(localStorage.getItem("delivery-location")) || {
      city: "Kolkata",
      area: "Park Street",
      latitude: null,
      longitude: null
    };
  });

  useEffect(() => {
    localStorage.setItem(
      "delivery-location",
      JSON.stringify(location)
    );
  }, [location]);

  return (
    <LocationContext.Provider value={{ location, setLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useLocation = () => useContext(LocationContext);