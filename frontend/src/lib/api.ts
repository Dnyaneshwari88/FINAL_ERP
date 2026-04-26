import { Store } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export function setupApiInterceptors(store: Store) {
  api.interceptors.request.use(function (config) {
    const token = store?.getState()?.auth?.user?.token;
    config.headers.Authorization = "Bearer " + token;
    return config;
  });
}

export function setupUnauthToast() {
  api.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response.status === 403) {
        toast.error("403 Unauthorized, Not allowed to access the resource");
      }
      return Promise.reject(error);
    }
  );
}

export default api;
