import axios from "axios";

const api = axios.create({
    baseURL: process.env.NODE_ENV === "production"
        ? `${process.env.NEXT_PUBLIC_API_URL}`
        : 'http://localhost:8000',
});

const getToken = () => {
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : null;
};


api.interceptors.request.use(
    function (config) {
        const tokenHeader = getToken();
        if (tokenHeader) {
            config.headers["Authorization"] = tokenHeader;
        } else {
            delete config.headers["Authorization"];
        }
        return config;
    },
    function (error) {
        return Promise.reject(error);
    }
);


api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = localStorage.getItem("refresh_token");
            if (refreshToken) {
                try {
                    const resp = await axios.post("/api/token/refresh/", {
                        refresh: refreshToken,
                    });

                    const newAccessToken = resp.data.access;

                    localStorage.setItem("token", newAccessToken);
                    originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;

                    return api(originalRequest);
                } catch (refreshError) {
                    localStorage.clear();
                    window.location.href = "/";
                    return Promise.reject(refreshError);
                }
            }
        }

        return Promise.reject(error);
    }
);

export default api;
