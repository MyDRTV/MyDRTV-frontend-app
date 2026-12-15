import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "access_token";
const USER_PK_KEY = "user_pk";

export const tokenStorage = {
  getToken: async (): Promise<string | null> => {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  },

  setToken: async (token: string): Promise<void> => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  },

  removeToken: async (): Promise<void> => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },

  getUserPk: async (): Promise<string | null> => {
    return await SecureStore.getItemAsync(USER_PK_KEY);
  },

  setUserPk: async (userPk: string): Promise<void> => {
    await SecureStore.setItemAsync(USER_PK_KEY, userPk);
  },

  removeUserPk: async (): Promise<void> => {
    await SecureStore.deleteItemAsync(USER_PK_KEY);
  },
};
