import { Image } from "expo-image";
import { Link, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

import { movieService } from "@/features/movies/services/movieService";
import type { Movie, MovieDetailsResult } from "@/features/movies/types/movieTypes";

// Henter og viser én film. Samme opbygning som MovieDetails på web: komponenten får id'et og henter selv filmen via service.
export default function MovieDetails({ id }: { id: string }) {
  const [result, setResult] = useState<MovieDetailsResult>();

  useEffect(() => {
    let active = true;

    movieService.getMovieDetails(id).then((details) => {
      if (active) setResult(details);
    });

    return () => {
      active = false;
    };
  }, [id]);

  const title = result?.status === "found" ? result.movie.movie_title : "";

  return (
    <>
      <Stack.Screen options={{ title }} />
      {!result && <ActivityIndicator accessibilityLabel="Henter film" style={styles.loading} />}
      {result?.status === "found" && <MovieInfo movie={result.movie} />}
      {result?.status === "not-found" && <Text style={styles.message}>Filmen findes ikke.</Text>}
      {result?.status === "error" && <Text style={styles.message}>Filmen kunne ikke hentes.</Text>}
      {result?.status === "unauthorized" && (
        <View style={styles.messageBox}>
          <Text>Du skal være logget ind for at se filmen.</Text>
          <Link href="/login">Log ind</Link>
        </View>
      )}
    </>
  );
}

// Selve visningen: plakat, titel, år, genrer og beskrivelse.
function MovieInfo({ movie }: { movie: Movie }) {
  const posterUrl = movie.movie_poster_url?.trim();
  const genres = movie.genres?.map((genre) => genre.genre_name).join(", ");

  return (
    // "automatic" lader iOS skubbe indholdet ned under Stack-headeren, så det ikke starter bag den.
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
    >
      {posterUrl ? (
        <Image
          source={{ uri: posterUrl }}
          contentFit="cover"
          accessibilityLabel={movie.movie_title}
          style={styles.poster}
        />
      ) : (
        <View style={[styles.poster, styles.placeholder]}>
          <Text>Ingen plakat</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.title} accessibilityRole="header">
          {movie.movie_title}
        </Text>
        <Text style={styles.metaText}>
          <Text style={styles.metaLabel}>Year:</Text> {movie.movie_release_year}
        </Text>
        {genres ? (
          <Text style={styles.metaText}>
            <Text style={styles.metaLabel}>Genre:</Text> {genres}
          </Text>
        ) : null}
      </View>

      {movie.movie_description ? (
        <View style={styles.descriptionSection}>
          <Text style={styles.heading} accessibilityRole="header">
            Description
          </Text>
          <Text style={styles.description}>{movie.movie_description}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: {
    marginTop: 32,
  },
  message: {
    padding: 16,
  },
  messageBox: {
    padding: 16,
    gap: 8,
  },
  container: {
    padding: 16,
    gap: 24,
  },
  // Fuld bredde, men lavere end plakatens 2:3. contentFit="cover" beskærer lige meget fra top og bund.
  poster: {
    width: "100%",
    aspectRatio: 4 / 5,
    borderRadius: 12,
    backgroundColor: "#EDF0F3",
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    gap: 8,
  },
  title: {
    color: "#171A20",
    fontSize: 26,
    fontWeight: "700",
  },
  metaText: {
    color: "#575D66",
    fontSize: 15,
  },
  metaLabel: {
    color: "#171A20",
  },
  descriptionSection: {
    gap: 8,
  },
  heading: {
    color: "#171A20",
    fontSize: 20,
    fontWeight: "700",
  },
  description: {
    color: "#171A20",
    fontSize: 16,
    lineHeight: 24,
  },
});
