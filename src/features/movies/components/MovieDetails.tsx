import { movieService } from "@/features/movies/services/movieService";
import { useRatings } from "@/features/ratings/hooks/useRatings";
import type {
  Movie,
  MovieDetailsResult,
} from "@/features/movies/types/movieTypes";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Image } from "expo-image";
import { Link, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { tokenStorage } from "@/services/storage/tokenStorage";
import { showAlert } from "@/services/dialogs";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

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
      {!result && (
        <ActivityIndicator
          accessibilityLabel="Loading movie"
          style={styles.loading}
        />
      )}
      {/* key: en ny film giver en ny MovieInfo, så rating-state starter forfra. */}
      {result?.status === "found" && (
        <MovieInfo key={result.movie.movie_pk} movie={result.movie} />
      )}
      {result?.status === "not-found" && (
        <Text style={styles.message}>Movie not found.</Text>
      )}
      {result?.status === "error" && (
        <Text style={styles.message}>Could not load the movie.</Text>
      )}
      {result?.status === "unauthorized" && (
        <View style={styles.messageBox}>
          <Text>You need to be logged in to see the movie.</Text>
          <Link href="/login">Log in</Link>
        </View>
      )}
    </>
  );
}

// Selve visningen: plakat, titel, år, genrer og beskrivelse.
function MovieInfo({ movie }: { movie: Movie }) {
  const [rating, setRating] = useState(0);
  const [ratingId, setRatingId] = useState<string>();
  const [isLoadingRating, setIsLoadingRating] = useState(true);
  const [ratingLoadError, setRatingLoadError] = useState(false);
  const [isSavingRating, setIsSavingRating] = useState(false);
  const {
    getMyRating,
    createRating,
    updateRating,
    deleteRating,
  } = useRatings();
  const posterUrl = movie.movie_poster_url?.trim();
  const genres = movie.genres?.map((genre) => genre.genre_name).join(", ");

  useEffect(() => {
    let active = true;

    const loadRating = async () => {
      try {
        if (Platform.OS !== "web" && !(await tokenStorage.getUserPk())) return;

        const userRating = await getMyRating(movie.movie_pk);

        if (active) {
          setRatingId(userRating?.rating_pk);
          setRating(userRating?.rating ?? 0);
        }
      } catch (error: unknown) {
        console.error("Rating API error", error);
        if (active) setRatingLoadError(true);
      } finally {
        if (active) setIsLoadingRating(false);
      }
    };

    void loadRating();

    return () => {
      active = false;
    };
  }, [getMyRating, movie.movie_pk]);

  const handleRatingPress = async (selectedRating: number) => {
    if (isLoadingRating || ratingLoadError || isSavingRating) return;

    setIsSavingRating(true);
    try {
      if (Platform.OS !== "web" && !(await tokenStorage.getUserPk())) {
        showAlert("Log in", "You need to be logged in to rate the movie.");
        return;
      }

      const nextRating =
        rating === selectedRating ? rating - 1 : selectedRating;

      if (nextRating === 0 && ratingId) {
        await deleteRating(ratingId);
        setRatingId(undefined);
      } else if (ratingId) {
        await updateRating(ratingId, { rating: nextRating });
      } else if (nextRating > 0) {
        const createdRating = await createRating(movie.movie_pk, {
          rating: nextRating,
        });
        setRatingId(createdRating.rating_pk);
      }

      setRating(nextRating);
    } catch (error: unknown) {
      console.error("Rating API error", error);
      showAlert("Could not save your rating", "Please try again later.");
    } finally {
      setIsSavingRating(false);
    }
  };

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
          <Text>No poster</Text>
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
      <View style={styles.ratingStars}>
        {Array.from({ length: 5 }, (_, index) => {
          const selected = index < rating;

          return (
            <Pressable
              key={index}
              style={styles.starButton}
              onPress={() => void handleRatingPress(index + 1)}
              disabled={
                isLoadingRating || ratingLoadError || isSavingRating
              }
              accessibilityRole="button"
              accessibilityLabel={`Rate ${index + 1} ${
                index === 0 ? "star" : "stars"
              }`}
              accessibilityState={{
                selected,
                disabled:
                  isLoadingRating || ratingLoadError || isSavingRating,
              }}
            >
              {selected ? (
                <FontAwesome name="star" size={24} color="black" />
              ) : (
                <FontAwesome name="star-o" size={24} color="black" />
              )}
            </Pressable>
          );
        })}
      </View>
      {ratingLoadError ? (
        <Text style={styles.message}>
          Could not load your rating. Please try again later.
        </Text>
      ) : null}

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
  ratingStars: {
    flexDirection: "row",
  },
  starButton: {
    padding: 4,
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
