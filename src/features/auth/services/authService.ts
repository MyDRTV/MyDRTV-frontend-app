import { Platform } from "react-native";

import { api } from "@/services/api/client";
import { LoginCredentials, LoginResponse, SignupInput } from "@/features/auth/types/authTypes";

import { tokenStorage } from "@/services/storage/tokenStorage";

export const authService = {
  // Signup. Backend opretter brugeren med rollen "user".
  signup: async (data: SignupInput): Promise<void> => {
    await api.post("/auth/signup", data);
  },

  // Login
  login: async (data: LoginCredentials): Promise<void> => {
    const response = await api.post<LoginResponse>("/auth/login", data);
    if (Platform.OS === "web") return;

    await tokenStorage.setToken(response.data.access_token);
    // user_pk gemmes, så profilen kan hente /users/:id (som cookien user_pk på web)
    await tokenStorage.setUserPk(response.data.user_pk);
  },

  // Delete user
  deleteUser: async (userId: string): Promise<void> => {
    await api.delete(`/users/${userId}`);
    if (Platform.OS === "web") return;

    await tokenStorage.removeToken();
    await tokenStorage.removeUserPk();
  },

  // Logout
  logout: async (): Promise<void> => {
    if (Platform.OS === "web") {
      await api.post("/auth/logout");
      return;
    }

    await tokenStorage.removeToken();
    await tokenStorage.removeUserPk();
  },
};
