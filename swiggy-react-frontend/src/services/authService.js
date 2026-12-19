
const API_BASE_URL =
  import.meta.env.VITE_AUTH_API_URL ||
  "http://18.60.149.134:8081/api/auth";

const TOKEN_KEY = "foodie-access-token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const saveToken = (token) =>
  localStorage.setItem(TOKEN_KEY, token);

export const removeToken = () =>
  localStorage.removeItem(TOKEN_KEY);

async function request(endpoint, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `Request failed: ${response.status}`
    );
  }

  return data;
}

export const authService = {
  register: (userData) =>
    request("/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  login: async (credentials) => {
    const data = await request("/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    if (!data.accessToken) {
      throw new Error("Login response did not contain an access token");
    }

    saveToken(data.accessToken);
    return data;
  },

  getProfile: () =>
    request("/me", {
      method: "GET",
    }),

  logout: async () => {
    try {
      return await request("/logout", {
        method: "POST",
      });
    } finally {
      removeToken();
    }
  },
};
