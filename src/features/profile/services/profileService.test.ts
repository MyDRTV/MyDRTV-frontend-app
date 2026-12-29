import { Platform } from "react-native";

import { profileService } from "@/features/profile/services/profileService";
import type { Profile } from "@/features/profile/types/profileTypes";
import { api } from "@/services/api/client";
import { tokenStorage } from "@/services/storage/tokenStorage";

jest.mock("@/services/api/client", () => ({
  api: {
    get: jest.fn(),
    patch: jest.fn(),
  },
}));

jest.mock("@/services/storage/tokenStorage", () => ({
  tokenStorage: { getUserPk: jest.fn() },
}));

const mockedApi = jest.mocked(api);
const mockedTokenStorage = jest.mocked(tokenStorage);

const profile: Profile = {
  user_pk: "user-1",
  user_name: "Test user",
  user_email: "test@example.test",
  user_role: "user",
};

describe("profileService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedTokenStorage.getUserPk.mockResolvedValue("user-1");
  });

  it("loads the signed-in user's profile", async () => {
    if (Platform.OS === "web") {
      mockedApi.get.mockResolvedValueOnce({
        data: { user_pk: "user-1" },
      } as never);
    }
    mockedApi.get.mockResolvedValueOnce({ data: profile } as never);

    await expect(profileService.getProfile()).resolves.toEqual(profile);

    if (Platform.OS === "web") {
      expect(mockedApi.get).toHaveBeenNthCalledWith(1, "/auth/session");
      expect(mockedTokenStorage.getUserPk).not.toHaveBeenCalled();
    } else {
      expect(mockedTokenStorage.getUserPk).toHaveBeenCalledTimes(1);
    }
    expect(mockedApi.get).toHaveBeenLastCalledWith("/users/user-1");
  });

  it("updates profile fields for the signed-in user", async () => {
    if (Platform.OS === "web") {
      mockedApi.get.mockResolvedValueOnce({
        data: { user_pk: "user-1" },
      } as never);
    }

    await profileService.updateProfile({ name: "Updated user" });

    expect(mockedApi.patch).toHaveBeenCalledWith("/users/user-1", {
      name: "Updated user",
    });
  });

  it("uses the dedicated password endpoint", async () => {
    if (Platform.OS === "web") {
      mockedApi.get.mockResolvedValueOnce({
        data: { user_pk: "user-1" },
      } as never);
    }

    await profileService.updatePassword("new-password");

    expect(mockedApi.patch).toHaveBeenCalledWith(
      "/users/user-1/password",
      { newPassword: "new-password" },
    );
  });
});
