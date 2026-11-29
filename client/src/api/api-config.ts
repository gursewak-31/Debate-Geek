import axios from "axios";
import { getToken, updateToken } from "@/utils/token-bridge";
import { refresh } from "./auth-api";

const request = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
});

request.interceptors.request.use(
    (req) => {
        const accessToken = getToken();

        if(accessToken && !req.headers.Authorization){ // is token valid and not already set in the request headers
            req.headers.Authorization = `Bearer ${accessToken}`;
        }

        return req;
    },
    (err) => {
        return Promise.reject(err);
    }
)

request.interceptors.response.use(
    (res) => {
        return res;
    },
    async (err) => {

        const originalRequest = err.config; // get request which fail

        if(err.response?.status !== 401 || 
        originalRequest._retry === true ||
        originalRequest.url === "/auth/refresh" ||
        originalRequest.url === "/auth/login" || 
        originalRequest.url === "/auth/signup"){
            return Promise.reject(err);
        }

        originalRequest._retry = true;

        try{
            const newAccessToken =  await refresh(); // update access token;

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return request(originalRequest);
        }catch (error) {
            updateToken(null); // set token null if refresh fail;
            return Promise.reject(error);
        }
    }
)

export { request };