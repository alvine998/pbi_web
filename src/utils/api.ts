import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://hello.pbi.web.id/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const isLoginRequest = config.url?.split("?")[0].replace(/\/$/, "") === "/auth/login";
    if (token && !isLoginRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const authorization = error.config?.headers?.Authorization;
    const sentBearerToken = typeof authorization === "string" && authorization.startsWith("Bearer ");

    if (error.response?.status === 401 && sentBearerToken && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("pbi:auth-expired"));
    }
    return Promise.reject(error);
  }
);

export default api;
