import { isAxiosError } from "axios";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

import { authService } from "@/features/auth/services/authService";

// Loginformular. Vises af ruten src/app/(auth)/login.tsx.
export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin() {
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await authService.login({ email: email.trim(), password });
      router.replace("/");
    } catch (error) {
      setErrorMessage(isAxiosError(error) && error.response?.status === 401 ? "Forkert e-mail eller adgangskode." : "Login mislykkedes. Prøv igen.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Login
      </Text>
      <View style={styles.field}>
        <Text>E-mail</Text>
        <TextInput accessibilityLabel="E-mail" placeholder="Indtast din e-mail" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} />
      </View>
      <View style={styles.field}>
        <Text>Adgangskode</Text>
        <TextInput accessibilityLabel="Adgangskode" placeholder="Indtast din adgangskode" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
      </View>

      {errorMessage ? <Text>{errorMessage}</Text> : null}
      <Button title={isSubmitting ? "Logger ind…" : "Log ind"} disabled={isSubmitting || !email.trim() || !password} onPress={handleLogin} />

      {/* replace: login bliver ikke liggende bagved, så man ikke kan gå tilbage */}
      <Text style={{ textAlign: "center" }}>
        Har du ikke en bruger?{" "}
        <Link href="/signup" replace style={{ textDecorationLine: "underline" }}>
          Signup
        </Link>
      </Text>
    </View>
  );
}

// gap i container: afstand mellem felterne. gap i field: label tæt på sit input.
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 16, gap: 36 },
  title: { fontSize: 32, fontWeight: "700", textAlign: "center", marginBottom: 16 },
  field: { gap: 6 },
  input: { borderWidth: 1, borderColor: "#888", borderRadius: 8, padding: 12 },
});
