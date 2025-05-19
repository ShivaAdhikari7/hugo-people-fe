import axios from "axios";
import Cookies from "js-cookie";
const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;
const axiosInstance = axios.create({
  baseURL,
  // timeout: 5000,
  headers: {
    "Content-Type": "application/json",
    accept: "application/json",
  },
});

// Add interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = Cookies.get("refresh_token");

        const response = await axios.post(`${baseURL}/api/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access, refresh } = response.data as {
          access: string;
          refresh: string;
        };
        Cookies.set("access_token", access);
        Cookies.set("refresh_token", refresh);

        axiosInstance.defaults.headers.common["Authorization"] =
          "Bearer " + access;
        originalRequest.headers["Authorization"] = "Bearer " + access;

        return axiosInstance(originalRequest);
      } catch (err) {
        console.log("Refresh token expired or invalid");
        console.log(err);
        // Redirect to login page
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
