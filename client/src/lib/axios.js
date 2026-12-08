import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  timeout: 15000,
});

axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      // Let the app's getUser() handle redirects on next mount.
      // Only hard-redirect if we're on a protected page and not on auth pages.
      const path = window.location.pathname;
      const isAuthPage = ["/login", "/register", "/forgot-password", "/reset-password"].some((p) =>
        path.startsWith(p)
      );
      if (!isAuthPage) window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);