import { Platform } from "react-native";

import { authService } from "@/features/auth/services/authService";
import { api } from "@/services/api/client";
import { tokenStorage } from "@/services/storage/tokenStorage";

jest.mock("@/services/api/client", () => ({
  api: {
    delete: jest.fn(),
    post: jest.fn(),
  },
}));

jest.mock("@/services/storage/tokenStorage", () => ({
  tokenStorage: {
    removeToken: jest.fn(),
    removeUserPk: jest.fn(),
    setToken: jest.fn(),
    setUserPk: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);
const mockedTokenStorage = jest.mocked(tokenStorage);

describe("authService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sends signup credentials to the auth endpoint", async () => {
    const signup = {
      username: "test-user",
      email: "test@example.test",
      password: "test-password",
    };

    await authService.signup(signup);

    expect(mockedApi.post).toHaveBeenCalledWith("/auth/signup", signup);
  });

  it("logs in and stores credentials on native platforms", async () => {
    const credentials = {
      email: "test@example.test",
      password: "test-password",
    };
    mockedApi.post.mockResolvedValueOnce({
      data: {
        access_token: "test-token",
        user_pk: "test-user",
        user_role: "user",
      },
    } as never);

    await authService.login(credentials);

    expect(mockedApi.post).toHaveBeenCalledWith("/auth/login", credentials);
    if (Platform.OS === "web") {
      expect(mockedTokenStorage.setToken).not.toHaveBeenCalled();
    } else {
      expect(mockedTokenStorage.setToken).toHaveBeenCalledWith("test-token");
      expect(mockedTokenStorage.setUserPk).toHaveBeenCalledWith("test-user");
    }
  });

  it("logs out according to the platform's session storage", async () => {
    await authService.logout();

    if (Platform.OS === "web") {
      expect(mockedApi.post).toHaveBeenCalledWith("/auth/logout");
    } else {
      expect(mockedTokenStorage.removeToken).toHaveBeenCalledTimes(1);
      expect(mockedTokenStorage.removeUserPk).toHaveBeenCalledTimes(1);
    }
  });

  it("deletes the user and clears native credentials", async () => {
    await authService.deleteUser("test-user");

    expect(mockedApi.delete).toHaveBeenCalledWith("/users/test-user");
    if (Platform.OS !== "web") {
      expect(mockedTokenStorage.removeToken).toHaveBeenCalledTimes(1);
      expect(mockedTokenStorage.removeUserPk).toHaveBeenCalledTimes(1);
    }
  });
});
