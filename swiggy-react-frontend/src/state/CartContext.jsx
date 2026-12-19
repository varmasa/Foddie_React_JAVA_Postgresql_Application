import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useLocation } from "./LocationContext";
import { useAuth } from "./AuthContext";
import { restaurants } from "../data";
import { cartService } from "../services/cartService";

const CartContext = createContext(null);

// Convert backend cart records into the frontend item structure.
function mapBackendItems(items = []) {
  return items.map((item) => {
    const restaurant = restaurants.find(
      (r) => String(r.id) === String(item.restaurantId)
    );

    const restaurantCity =
      restaurant?.city ||
      String(item.restaurantId).split("-")[0];

    return {
      // Food item ID is used by the existing frontend UI.
      id: item.foodItemId,

      // Database cart record ID is used for PUT and DELETE.
      cartItemId: item.id,

      restaurantId: item.restaurantId,
      restaurantName:
        item.restaurantName || restaurant?.name || "Restaurant",

      restaurantArea: restaurant?.area || "",
      restaurantCity,

      name: item.foodName,
      image: item.image || restaurant?.image || "",
      price: Number(item.price),
      quantity: Number(item.quantity || 0),
    };
  });
}

export function CartProvider({ children }) {
  const { location } = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const city = location?.city || "Kolkata";

  // ================= LOAD BACKEND CART =================

  const refreshCart = useCallback(async () => {
    if (!user) {
      setAllItems([]);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await cartService.getCart();
      setAllItems(mapBackendItems(response?.items || []));
    } catch (err) {
      setError(err.message || "Unable to load cart.");
      console.error("Load cart error:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setAllItems([]);
      setError("");
      return;
    }

    refreshCart();
  }, [user, authLoading, refreshCart]);

  // ================= CURRENT CITY CART =================

  const items = useMemo(
    () =>
      allItems.filter(
        (item) => item.restaurantCity === city
      ),
    [allItems, city]
  );

  // ================= ADD ITEM =================

  const add = async (item) => {
    if (!user) {
      throw new Error("Please login before adding items to your cart.");
    }

    const restaurant = restaurants.find(
      (r) => String(r.id) === String(item.restaurantId)
    );

    if (!restaurant) {
      throw new Error("Restaurant details not found.");
    }

    setError("");

    try {
      const response = await cartService.addItem({
        restaurantId: String(item.restaurantId),
        restaurantName:
          item.restaurantName || restaurant.name,
        foodItemId: String(item.id),
        foodName: item.name,
        image: item.image || "",
        price: Number(item.price),
        quantity: 1,
      });

      setAllItems(mapBackendItems(response?.items || []));

      return response;
    } catch (err) {
      setError(err.message || "Unable to add item.");
      throw err;
    }
  };

  // ================= CHANGE QUANTITY =================

  const change = async (id, delta) => {
    if (!user) {
      throw new Error("Please login to update your cart.");
    }

    const cartItem = allItems.find(
      (item) =>
        String(item.id) === String(id) ||
        String(item.cartItemId) === String(id)
    );

    if (!cartItem) {
      return;
    }

    const newQuantity = cartItem.quantity + delta;

    setError("");

    try {
      let response;

      if (newQuantity <= 0) {
        response = await cartService.removeItem(
          cartItem.cartItemId
        );
      } else {
        response = await cartService.updateQuantity(
          cartItem.cartItemId,
          newQuantity
        );
      }

      setAllItems(mapBackendItems(response?.items || []));
    } catch (err) {
      setError(err.message || "Unable to update quantity.");
      throw err;
    }
  };

  // ================= CLEAR CURRENT CITY CART =================

  const clear = async () => {
  if (!user) {
    setAllItems([]);
    return;
  }

  const cityItems = allItems.filter(
    (item) => item.restaurantCity === city
  );

  setError("");

  try {
    await Promise.all(
      cityItems.map((item) =>
        cartService.removeItem(item.cartItemId)
      )
    );

    await refreshCart();
  } catch (err) {
    setError(err.message || "Unable to clear cart.");
    await refreshCart();
    throw err;
  }
};

  // ================= CART COUNT =================

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // ================= SUBTOTAL =================

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        add,
        change,
        clear,
        count,
        subtotal,
        loading,
        error,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ================= CUSTOM HOOK =================

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};