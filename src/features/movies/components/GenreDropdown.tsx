import Feather from "@expo/vector-icons/Feather";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { movieService } from "@/features/movies/services/movieService";
import type { Genre } from "@/features/movies/types/movieTypes";

type Props = {
  // Den valgte genre. Tom tekst betyder alle genrer.
  selected: string;
  onSelect: (genre: string) => void;
};

// Dropdown til at vælge genre på forsiden (som genre-listen på web).
export default function GenreDropdown({ selected, onSelect }: Props) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    movieService
      .getGenres()
      .then(setGenres)
      .catch(() => setGenres([]));
  }, []);

  function choose(genre: string) {
    onSelect(genre);
    setIsOpen(false);
  }

  // "" = alle genrer, derefter genrerne fra backend.
  const options = ["", ...genres.map((genre) => genre.genre_name)];

  return (
    <View>
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityLabel="Choose genre"
        accessibilityState={{ expanded: isOpen }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{selected || "All genres"}</Text>
        <Feather
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color="#575D66"
        />
      </Pressable>

      {isOpen ? (
        <View style={styles.list}>
          {options.map((genre) => (
            <Pressable
              key={genre || "all"}
              onPress={() => choose(genre)}
              accessibilityRole="button"
              accessibilityState={{ selected: genre === selected }}
              style={styles.option}
            >
              <Text style={genre === selected ? styles.selected : undefined}>
                {genre || "All genres"}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  buttonText: {
    fontSize: 16,
  },
  // Listen folder sig ud under knappen og skubber filmene ned. Genrerne står i to kolonner.
  list: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  option: {
    width: "50%",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selected: {
    fontWeight: "700",
  },
});
