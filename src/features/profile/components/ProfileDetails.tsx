import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";

import { authService } from "@/features/auth/services/authService";
import EditableField from "@/features/profile/components/EditableField";
import { profileService } from "@/features/profile/services/profileService";
import type { Profile } from "@/features/profile/types/profileTypes";

// Viser den indloggede brugers oplysninger, som kan redigeres.
export default function ProfileDetails() {
  const router = useRouter();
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

  async function handleLogout() {
    await authService.logout();
    router.replace("/login");
  }

  if (hasError) {
    return (
      <View style={styles.container}>
        <Text>Profilen kunne ikke hentes.</Text>
        <Link href="/login">Log ind</Link>
      </View>
    );
  }

  if (!profile) return <Text style={styles.container}>Henter profil…</Text>;

  async function saveName(name: string) {
    await profileService.updateProfile({ name });
    setProfile({ ...profile!, user_name: name });
  }

  async function saveEmail(email: string) {
    await profileService.updateProfile({ email });
    setProfile({ ...profile!, user_email: email });
  }

  // Sletter kontoen i backend (DELETE /users/:id) og sender brugeren til login.
  async function deleteAccount() {
    try {
      await authService.deleteUser(profile!.user_pk);
      router.replace("/login");
    } catch {
      Alert.alert("Could not delete account", "Please try again later.");
    }
  }

  // Sletning kan ikke fortrydes, så brugeren skal bekræfte først.
  function handleDeleteAccount() {
    Alert.alert("Delete account", "Are you sure? Your account will be permanently deleted.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: deleteAccount },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <EditableField label="Name" value={profile.user_name} onSave={saveName} />
        <EditableField label="Email" value={profile.user_email} onSave={saveEmail} />
        <EditableField label="Password" value="" onSave={profileService.updatePassword} secret />
      </View>

      <View style={styles.actions}>
        <Button title="Log out" onPress={handleLogout} />
        <Button title="Delete account" color="#C62828" onPress={handleDeleteAccount} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 32,
    gap: 40,
  },
  actions: {
    gap: 40,
  },
  card: {
    padding: 16,
    gap: 56,
    borderWidth: 1,
    borderColor: "#DADDE2",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
});
