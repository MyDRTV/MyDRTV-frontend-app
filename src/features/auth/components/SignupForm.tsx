import { isAxiosError } from "axios";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

import { authService } from "@/features/auth/services/authService";

// Oversætter en fejl fra backend til en besked, brugeren kan læse.
function toErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) return "Oprettelsen mislykkedes. Prøv igen.";

  const status = error.response?.status;
  const message = error.response?.data?.message;

  // 409: brugernavn eller email er optaget. 400: validering fejlede, fx for kort adgangskode.
  if (status === 409 || status === 400) {
    return Array.isArray(message) ? message[0] : (message ?? "Tjek dine oplysninger.");
  }
  return "Oprettelsen mislykkedes. Prøv igen.";
}

// Signupformular. Vises af ruten src/app/(auth)/signup.tsx.
export default function SignupForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSignup() {
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await authService.signup({ username: username.trim(), email: email.trim(), password });
      // Log ind med det samme, så brugeren ikke skal skrive oplysningerne igen.
      await authService.login({ email: email.trim(), password });
      router.replace("/");
    } catch (error) {
      setErrorMessage(toErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Signup
      </Text>
      <View style={styles.field}>
        <Text>Brugernavn</Text>
        <TextInput accessibilityLabel="Brugernavn" placeholder="Vælg et brugernavn" autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} style={styles.input} />
      </View>
      <View style={styles.field}>
        <Text>E-mail</Text>
        <TextInput accessibilityLabel="E-mail" placeholder="Indtast din e-mail" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} />
      </View>
      <View style={styles.field}>
        <Text>Adgangskode</Text>
        <TextInput accessibilityLabel="Adgangskode" placeholder="Mindst 8 tegn" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
      </View>

      {errorMessage ? <Text>{errorMessage}</Text> : null}
      <Button title={isSubmitting ? "Opretter…" : "Opret bruger"} disabled={isSubmitting || !username.trim() || !email.trim() || !password} onPress={handleSignup} />

      <Text style={{ textAlign: "center" }}>
        Har du allerede en bruger?{" "}
        <Link href="/login" replace style={{ textDecorationLine: "underline" }}>
          Log ind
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
