import { getToken } from "./authService";

const API_BASE_URL =
  import.meta.env.VITE_CART_API_URL ||
  "http://18.60.149.134:8082/api/cart";

async function request(endpoint = "", options = {}) {
  const token = getToken();

  if (!token) {
    throw new Error("Please login to access your cart.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message ||
      data.error ||
      `Cart request failed (${response.status})`
    );
  }

  return data;
}

export const cartService = {
  getCart() {
    return request();
  },

  addItem(item) {
    return request("/items", {
      method: "POST",
      body: JSON.stringify(item),
    });
  },

  updateQuantity(cartItemId, quantity) {
    return request(`/items/${cartItemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
  },

  removeItem(cartItemId) {
    return request(`/items/${cartItemId}`, {
      method: "DELETE",
    });
  },

  clearCart() {
    return request("", {
      method: "DELETE",
    });
  },
};
