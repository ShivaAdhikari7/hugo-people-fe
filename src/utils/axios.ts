import axios from "axios";
import Cookies from "js-cookie";
import { removeCookie } from "./cookieUtils";
const baseURL = process.env.NEXT_PUBLIC_BACKEND_URL;
const axiosInstance = axios.create({
  baseURL,
  // timeout: 5000,
  headers: {
    "Content-Type": "application/json",
    accept: "application/json",
  },
});

// Add request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    if (
      config.url?.includes("/api/token/") ||
      config.url?.includes("/api/login/") ||
      config.url?.includes("/api/refresh/")
    ) {
      return config;
    }
    const token = Cookies.get("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response.status === 401 &&
      !originalRequest._retry &&
      error.response.data.code == "token_not_valid"
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = Cookies.get("refresh_token");

        const response = await axios.post(`${baseURL}/api/token/refresh/`, {
          refresh: refreshToken,
        });
        const { access: access_token, refresh: refresh_token } =
          response.data as {
            access: string;
            refresh: string;
          };
        Cookies.set("access_token", access_token);
        Cookies.set("refresh_token", refresh_token);

        axiosInstance.defaults.headers.common["Authorization"] =
          "Bearer " + access_token;
        originalRequest.headers["Authorization"] = "Bearer " + access_token;

        return axiosInstance(originalRequest);
      } catch (err) {
        console.log("Refresh token expired or invalid");
        console.log(err);
        removeCookie("access_token");
        removeCookie("refresh_token");
        removeCookie("ongoingUseCase");
        removeCookie("ongoingUseCaseId");
        window.location.href = "/login";
      }
    }
    if (error.response.status === 409) {
      return Promise.resolve(error.response);
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
