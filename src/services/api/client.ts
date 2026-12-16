// axios er en HTTP-klient, der bruges til at foretage API-anmodninger.
// I dette tilfælde bruges axios til at oprette en instans af API-klienten,
// som kan bruges til at kommunikere med backend-serveren.
import { create, type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { router } from "expo-router";
import { Platform } from "react-native";

import { tokenStorage } from "@/services/storage/tokenStorage";

// Opret Axios-instansen med standardindstillinger
export const api = create({
  baseURL: Platform.OS === "web" ? "/api/mydrtv" : process.env.EXPO_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor for at tilføje Authorization header til alle anmodninger, hvis token er tilgængeligt
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (Platform.OS === "web") return config;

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
    const isAuthRequest = ["/auth/login", "/auth/signup", "/auth/logout"].includes(
      error.config?.url ?? "",
    );

    if (error.response?.status === 401 && !isAuthRequest) {
      if (Platform.OS !== "web") {
        await tokenStorage.removeToken();
        await tokenStorage.removeUserPk();
      }
      router.replace("/login");
    }

    return Promise.reject(error);
  },
);
