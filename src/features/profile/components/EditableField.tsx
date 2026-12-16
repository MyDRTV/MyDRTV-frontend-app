import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { Button, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  label: string;
  value: string;
  onSave: (value: string) => Promise<void>;
  // secret: til password. Værdien vises som prikker, og feltet starter tomt.
  secret?: boolean;
};

// Én linje på profilen med et redigeringsikon. Trykker man på ikonet, åbner inputfeltet.
export default function EditableField({ label, value, onSave, secret }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function startEditing() {
    setDraft(secret ? "" : value);
    setError("");
    setIsEditing(true);
  }

  async function handleSave() {
    try {
      await onSave(draft.trim());
      setIsEditing(false);
    } catch {
      setError("Could not save. Check that it is filled in correctly.");
    }
  }

  if (!isEditing) {
    return (
      <View style={styles.row}>
        <Text style={styles.text}>
          <Text style={styles.label}>{label}: </Text>
          {secret ? "••••••••" : value}
        </Text>
        <Pressable onPress={startEditing} accessibilityLabel={`Edit ${label}`}>
          <Feather name="edit" size={24} color="black" />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.editor}>
      <TextInput
        accessibilityLabel={label}
        value={draft}
        onChangeText={setDraft}
        secureTextEntry={secret}
        placeholder={secret ? "New password" : undefined}
        autoCapitalize="none"
        autoFocus
        style={styles.input}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.row}>
        <Button title="Cancel" onPress={() => setIsEditing(false)} />
        <Button title="Save" onPress={handleSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  text: {
    fontSize: 16,
  },
  label: {
    color: "#575D66",
  },
  editor: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  error: {
    color: "#B3261E",
  },
});
