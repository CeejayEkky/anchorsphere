import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  timeout: 15000,
});

axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => {
    // Expected: /auth/me returns 401 on cold start before login
    const isMeCheck =
      error.config?.url?.includes("/auth/me") &&
      error.response?.status === 401;
    if (isMeCheck) return Promise.reject(error); // <- silent

    // Surface the real reason in dev
    if (import.meta.env.DEV) {
      if (!error.response) {
        console.error(
          "🌐 Network error — backend unreachable or CORS blocked:",
          error.message,
          "→ check backend is running + FRONTEND_URL matches:",
          window.location.origin
        );
      } else {
        console.error(
          "🔴 API error:",
          error.response.status,
          error.response.data
        );
      }
    }

    return Promise.reject(error);
  }
);