import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { profileService } from "@/features/profile/services/profileService";
import type { Profile } from "@/features/profile/types/profileTypes";

// Henter den indloggede brugers profil og gemmer ændringer i navn og email.
export function useProfile() {
  const [profile, setProfile] = useState<Profile>();
  const [hasError, setHasError] = useState(false);

  // Hentes, hver gang fanen vises, så profilen passer efter login.
  useFocusEffect(
    useCallback(() => {
      profileService
        .getProfile()
        .then((result) => {
          setProfile(result);
          setHasError(false);
        })
        .catch(() => setHasError(true));
    }, []),
  );

  async function saveName(name: string) {
    await profileService.updateProfile({ name });
    setProfile((current) => current && { ...current, user_name: name });
  }

  async function saveEmail(email: string) {
    await profileService.updateProfile({ email });
    setProfile((current) => current && { ...current, user_email: email });
  }

  return { profile, hasError, saveName, saveEmail };
}
