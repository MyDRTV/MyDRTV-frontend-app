import { Link, useRouter } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";

import { authService } from "@/features/auth/services/authService";
import EditableField from "@/features/profile/components/EditableField";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { profileService } from "@/features/profile/services/profileService";
import { confirmDeletion, showAlert } from "@/services/dialogs";

// Viser den indloggede brugers oplysninger, som kan redigeres.
export default function ProfileDetails() {
  const router = useRouter();
  const { profile, hasError, saveName, saveEmail } = useProfile();

  async function handleLogout() {
    try {
      await authService.logout();
      router.replace("/login");
    } catch {
      showAlert("Could not log out", "Please try again later.");
    }
  }

  if (hasError) {
    return (
      <View style={styles.container}>
        <Text>Could not load your profile.</Text>
        <Link href="/login">Log in</Link>
      </View>
    );
  }

  if (!profile) return <Text style={styles.container}>Loading profile…</Text>;

  // Sletter kontoen i backend (DELETE /users/:id) og sender brugeren til login.
  async function deleteAccount() {
    try {
      await authService.deleteUser(profile!.user_pk);
      router.replace("/login");
    } catch {
      showAlert("Could not delete account", "Please try again later.");
    }
  }

  // Sletning kan ikke fortrydes, så brugeren skal bekræfte først.
  function handleDeleteAccount() {
    confirmDeletion("Delete account", "Are you sure? Your account will be permanently deleted.", deleteAccount);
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
