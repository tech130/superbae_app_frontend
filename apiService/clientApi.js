import axios from "axios";
import urls from "./urls"

const { CancelToken, create, isCancel } = axios;

const clientApi = create({
    baseURL: urls.baseURL,
});

export const getGuestSessionId = () => {
    if (typeof window !== "undefined") {
        let sessionId = localStorage.getItem("guest_session_id");
        if (!sessionId) {
            sessionId = "guest_" + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
            localStorage.setItem("guest_session_id", sessionId);
        }
        return sessionId;
    }
    return null;
};

clientApi.interceptors.request.use((config) => {
    const sessionId = getGuestSessionId();
    if (sessionId) {
        config.headers["X-Guest-Session-ID"] = sessionId;
    }
    return config;
});

export { CancelToken, isCancel };

export default clientApi;
