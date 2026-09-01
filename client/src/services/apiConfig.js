import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

const getToken = () => {
  return new Promise((resolve) => {
    resolve(`Bearer ${localStorage.getItem("token") || null}`);
  });
};

api.interceptors.request.use(
  async function (config) {
    config.headers["Authorization"] = await getToken();
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);


api.interceptors.response.use(
  (response) => response, // If the request is successful, pass it through untouched
  async (error) => {
    const originalRequest = error.config;

    // Check if the server returned 401 (Unauthorized) and ensure we haven't already retried this request
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Mark request so we don't loop indefinitely

      // Grab your long-lived 1-day refresh token from storage
      const refreshToken = localStorage.getItem("refresh_token");

      if (refreshToken) {
        try {
          // Hit the Django refresh endpoint directly using raw axios (avoids request interceptor loop)
          const resp = await axios.post("http://localhost:8000/api/token/refresh/", {
            refresh: refreshToken,
          });

          const newAccessToken = resp.data.access;

          // Save the shiny new short-lived token to Local Storage
          localStorage.setItem("token", newAccessToken);

          // Swap out the old header with the new token
          originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;

          // Re-fire the original request that originally failed!
          return api(originalRequest);
        } catch (refreshError) {
          // If the refresh token itself is expired or bad, force a total logout
          localStorage.clear();
          window.location.href = "/home"; // Redirect to login page
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
