const API_BASE_URL =
  import.meta.env.VITE_ORDER_API_URL ||
  "http://18.60.149.134:8083/api/orders";

const TOKEN_KEY = "foodie-access-token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

async function request(path = "", options = {}) {
  const token = getToken();
  if (!token) throw new Error("Please login to continue.");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); }
    catch { data = { message: text }; }
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data?.detail || data?.error ||
      `Order request failed (${response.status})`
    );
  }

  return data;
}

export const orderService = {
  // Backend calculates the amount from the authenticated user's database cart.
  // Do not send amount, items, or payment details from the browser.
  placeOrder: () => request("", { method: "POST" }),
  getOrders: () => request("", { method: "GET" }),
  getOrder: (id) => request(`/${encodeURIComponent(id)}`, { method: "GET" }),
};
