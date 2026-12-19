
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { LocationProvider } from "./state/LocationContext";
import { AuthProvider } from "./state/AuthContext";
import { CartProvider } from "./state/CartContext";

import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <LocationProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </LocationProvider>
    </BrowserRouter>
  </React.StrictMode>
);
