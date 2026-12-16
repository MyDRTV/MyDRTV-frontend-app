import { api } from "../../../global/services/api/client";
import { LoginCredentials, LoginResponse, SignupInput, UpdateUser, User } from "../types/authTypes";

import { tokenStorage } from "../../../global/services/storage/tokenStorage";

export const authService = {
  // Signup. Backend opretter brugeren med rollen "user".
  signup: async (data: SignupInput): Promise<void> => {
    await api.post("/auth/signup", data);
  },

  // Login
  login: async (data: LoginCredentials): Promise<void> => {
    const response = await api.post<LoginResponse>("/auth/login", data);
    await tokenStorage.setToken(response.data.access_token);
    // user_pk gemmes, så profilen kan hente /users/:id (som cookien user_pk på web)
    await tokenStorage.setUserPk(response.data.user_pk);
  },

  // Update user
  updateUser: async (userId: string, data: UpdateUser): Promise<User> => {
    const response = await api.patch<User>(`/users/${userId}`, data);

    return response.data;
  },

  // Delete user
  deleteUser: async (userId: string): Promise<void> => {
    await api.delete(`/users/${userId}`);

    await tokenStorage.removeToken();
    await tokenStorage.removeUserPk();
  },

  // Logout
  logout: async (): Promise<void> => {
    await tokenStorage.removeToken();
    await tokenStorage.removeUserPk();
  },
};
