// The two helpers the app page uses from superbaeshop-new/components/features/shared.js
// (apiError and useApi), copied without the shop's Redux store. The APP site has no customer
// sign-in, so requests go out exactly as they did for a signed-out visitor on the HOME site.
import { useMemo } from "react";
import clientApi from "../../apiService/clientApi";

export const apiError = (err) => {
    const data = err?.response?.data;
    if (err?.response?.status === 429) return "Please wait a little and try again.";
    if (data && typeof data === "object") {
        const first = Object.values(data)[0];
        if (Array.isArray(first)) return first[0];
        if (typeof first === "string") return first;
    }
    return "Something went wrong. Please try again.";
};

export const useApi = () =>
    useMemo(
        () => ({
            signedIn: false,
            get: (url, params) => clientApi.get(url, { params }).then((res) => res.data),
            post: (url, data) => clientApi.post(url, data).then((res) => res.data),
        }),
        []
    );
