import axios from "axios";
import { toast } from "react-toastify";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 15000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const msg = error.response?.data?.message || "";

    // Detect "logged in from another device" FIRST — this overrides everything
    const kickedOut =
      status === 401 && msg.toLowerCase().includes("another device");

    if (kickedOut) {
      if (!window.location.pathname.startsWith("/login")) {
        toast.info("You were logged out because your account was used on another device.");
      }
      return Promise.reject(error);
    }

    // THEN the expected /auth/me cold-start 401
    const isMeCheck =
      error.config?.url?.includes("/auth/me") && error.response?.status === 401;
    if (isMeCheck) return Promise.reject(error);

    // Generic 401
    if (status === 401) {
      const path = window.location.pathname;
      const isAuthPage = ["/login", "/register", "/forgot-password", "/reset-password"]
        .some((p) => path.startsWith(p));
      if (!isAuthPage) window.location.href = "/login";
    }

    // ... logging ...
    return Promise.reject(error);
  }
);
