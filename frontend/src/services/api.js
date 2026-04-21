/**
 * Axios client for FastAPI backend.
 * Vite dev server proxies /api and /generate-layout to port 8000.
 */
import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(email, password) {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data;
}

export async function register(email, password) {
  const { data } = await api.post("/api/auth/register", { email, password });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get("/api/auth/me");
  return data;
}

export async function listLayouts(skip = 0, limit = 10) {
  const { data } = await api.get("/api/layouts", { params: { skip, limit } });
  return data;
}

export async function getLayout(id) {
  const { data } = await api.get(`/api/layouts/${id}`);
  return data;
}

export async function saveLayout(payload) {
  const { data } = await api.post("/api/layouts", payload);
  return data;
}

export async function generateLayout(body) {
  const { data } = await api.post("/generate-layout", body);
  return data;
}

/** Download PDF with JWT (blob). */
export async function downloadLayoutPdf(layoutId) {
  const { data } = await api.get(`/api/layouts/${layoutId}/pdf`, {
    responseType: "blob",
  });
  return data;
}
