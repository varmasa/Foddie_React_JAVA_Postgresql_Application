import axios from "axios";

// Change this URL when your Spring Boot API Gateway is ready.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://18.60.204.188:8080/api",
  headers: {"Content-Type":"application/json"}
});

// Example usage:
// api.get("/restaurants")
// api.get(`/restaurants/${id}/menu`)
// api.post("/orders", orderPayload)
