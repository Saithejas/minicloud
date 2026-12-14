
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every authenticated request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired or invalid JWT tokens.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export interface Instance {
  id: number;
  name: string;
  image: string;
  container_id: string | null;
  cpu_limit: number;
  memory_limit: number;
  status: string;
  owner_id: number;
  created_at: string;
}

export interface InstanceCreate {
  name: string;
  image: "python:3.12-slim";
  cpu_limit: number;
  memory_limit: number;
}

export const instanceApi = {
  getAll: () =>
    api.get<Instance[]>("/instances/"),

  getById: (id: number) =>
    api.get<Instance>(`/instances/${id}`),

  getMetrics: (id: number) =>
    api.get(`/instances/${id}/metrics`),

  create: (data: InstanceCreate) =>
    api.post<Instance>("/instances/", data),

  start: (id: number) =>
    api.post(`/instances/${id}/start`),

  stop: (id: number) =>
    api.post(`/instances/${id}/stop`),

  restart: (id: number) =>
    api.post(`/instances/${id}/restart`),

  delete: (id: number) =>
    api.delete(`/instances/${id}`),
};

export default api;
