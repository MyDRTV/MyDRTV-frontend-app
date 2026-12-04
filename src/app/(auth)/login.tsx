import { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";

import { authService } from "@/features/auth/services/authService";

export default function LoginScreen() {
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
    <View style={{ flex: 1, justifyContent: "center", padding: 16, gap: 12 }}>
      <Text>E-mail</Text>
      <TextInput accessibilityLabel="E-mail" placeholder="Indtast din e-mail" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" value={email} onChangeText={setEmail} style={{ borderWidth: 1, borderColor: "#888", borderRadius: 8, padding: 12 }} />
      <Text>Adgangskode</Text>
      <TextInput accessibilityLabel="Adgangskode" placeholder="Indtast din adgangskode" secureTextEntry value={password} onChangeText={setPassword} style={{ borderWidth: 1, borderColor: "#888", borderRadius: 8, padding: 12 }} />

      {errorMessage ? <Text>{errorMessage}</Text> : null}
      <Button title={isSubmitting ? "Logger ind…" : "Log ind"} disabled={isSubmitting || !email.trim() || !password} onPress={handleLogin} />
    </View>
  );
}
