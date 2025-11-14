import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  withCredentials: true, // this is crucial!
});

// Attach Sanctum token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const csrf = () => api.get("http://localhost:8000/sanctum/csrf-cookie");
export default api;