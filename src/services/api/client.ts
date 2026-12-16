// axios er en HTTP-klient, der bruges til at foretage API-anmodninger.
// I dette tilfælde bruges axios til at oprette en instans af API-klienten,
// som kan bruges til at kommunikere med backend-serveren.
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { router } from "expo-router";

import { tokenStorage } from "@/services/storage/tokenStorage";

// Opret Axios-instansen med standardindstillinger
export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor for at tilføje Authorization header til alle anmodninger, hvis token er tilgængeligt
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token: string | null = await tokenStorage.getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor: svarer backend 401, er brugeren ikke logget ind, eller tokenet er udløbet.
// Så slettes det gemte login, og brugeren sendes til login-siden (som apiFetch på web).
// /auth/-kald springes over, så forkert adgangskode ved login ikke sender brugeren videre.
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const isAuthRequest = error.config?.url?.startsWith("/auth/");

    if (error.response?.status === 401 && !isAuthRequest) {
      await tokenStorage.removeToken();
      await tokenStorage.removeUserPk();
      router.replace("/login");
    }

    return Promise.reject(error);
  },
);
