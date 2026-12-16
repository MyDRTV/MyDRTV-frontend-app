import { api } from "@/services/api/client";
import { tokenStorage } from "@/services/storage/tokenStorage";
import { Profile, UpdateProfileInput } from "@/features/profile/types/profileTypes";

export const profileService = {
  // get profile (den indloggede bruger)
  getProfile: async (): Promise<Profile> => {
    const userPk = await tokenStorage.getUserPk();
    const response = await api.get<Profile>(`/users/${userPk}`);

    return response.data;
  },

  // update name og/eller email
  updateProfile: async (data: UpdateProfileInput): Promise<void> => {
    const userPk = await tokenStorage.getUserPk();
    await api.patch(`/users/${userPk}`, data);
  },

  // update password (har sit eget endpoint i backend)
  updatePassword: async (newPassword: string): Promise<void> => {
    const userPk = await tokenStorage.getUserPk();
    await api.patch(`/users/${userPk}/password`, { newPassword });
  },
};
