import Feather from "@expo/vector-icons/Feather";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

type Props = {
  // Kaldes med søgeteksten. Forsiden henter så de film, der matcher.
  onSearch: (search: string) => void;
};

// Søgefelt til forsiden (som MovieSearch på web).
// Søgningen venter 300 ms efter sidste tastetryk, så der ikke sendes et request for hvert bogstav.
export default function MovieSearch({ onSearch }: Props) {
  const [query, setQuery] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Rydder ventende søgning, når komponenten forsvinder.
  useEffect(() => () => clearPending(), []);

  function clearPending() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  }

  function handleChange(value: string) {
    setQuery(value);
    clearPending();
    timeoutRef.current = setTimeout(() => onSearch(value.trim()), 300);
  }

  // Søg med det samme, når brugeren trykker "Søg" på tastaturet.
  function handleSubmit() {
    clearPending();
    onSearch(query.trim());
  }

  // Ryd feltet og vis alle film igen.
  function clearSearch() {
    clearPending();
    setQuery("");
    onSearch("");
  }

  return (
    <View style={styles.field}>
      <Feather name="search" size={18} color="#575D66" />
      <TextInput
        accessibilityLabel="Search for movies"
        placeholder="Search movies..."
        placeholderTextColor="#4B5563"
        value={query}
        onChangeText={handleChange}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
      {query ? (
        <Pressable
          onPress={clearSearch}
          accessibilityLabel="Clear search and show all movies"
          hitSlop={8}
        >
          <Feather name="x" size={18} color="#575D66" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
  },
});
