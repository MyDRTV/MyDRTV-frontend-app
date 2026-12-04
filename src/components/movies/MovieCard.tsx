import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Movie } from "@/features/movies/types/movieTypes";

export default function MovieCard({ movie }: { movie: Movie }) {
  const genre = movie.genres[0]?.genre_name;
  const posterUrl = movie.movie_poster_url?.trim();

  return (
    <View style={styles.column}>
      <Link href={{ pathname: "/movies/[id]", params: { id: movie.movie_pk } }} asChild>
        <Pressable style={styles.card} accessibilityLabel={movie.movie_title}>
          {posterUrl ? (
            <Image source={{ uri: posterUrl }} contentFit="cover" recyclingKey={movie.movie_pk} style={styles.poster} />
          ) : (
            <View style={[styles.poster, styles.placeholder]}>
              <Text>Ingen plakat</Text>
            </View>
          )}

          <View style={styles.info}>
            {genre ? <Text style={styles.genre}>{genre}</Text> : null}
            <Text style={styles.title} numberOfLines={2}>
              {movie.movie_title}
            </Text>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    width: "50%",
    paddingHorizontal: 6,
  },
  card: {
    flex: 1,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#DADDE2",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  poster: {
    width: "100%",
    aspectRatio: 2 / 3,
    backgroundColor: "#EDF0F3",
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    padding: 10,
    gap: 4,
  },
  genre: {
    color: "#575D66",
    fontSize: 13,
  },
  title: {
    color: "#171A20",
    fontSize: 16,
    fontWeight: "700",
  },
});
