import type { Movie } from "@/features/movies/types/movieTypes";
import { useWatchlist } from "@/features/watchlist/hooks/useWatchlist";
import type { WatchlistItem } from "@/features/watchlist/types/watchlistTypes";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image } from "expo-image";
import { Link } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { showAlert } from "@/services/dialogs";

export default function MovieCard({
  movie,
  isSaved = false,
  canToggleSaved = true,
  onAdd,
  onRemove,
}: {
  movie: Movie;
  isSaved?: boolean;
  canToggleSaved?: boolean;
  onAdd?: (movieId: string) => Promise<WatchlistItem>;
  onRemove?: (movieId: string) => Promise<void>;
}) {
  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  const posterUrl = movie.movie_poster_url?.trim();

  const [saved, setSaved] = React.useState(isSaved);
  const [isTogglingSaved, setIsTogglingSaved] = React.useState(false);

  const { addToWatchlist, removeFromWatchlist } = useWatchlist();

  // Følger isSaved, når den ændrer sig udefra (fx når watchlisten er hentet).
  // Gøres under render i stedet for i en effect, så kortet ikke først tegnes med den gamle værdi.
  const [previousIsSaved, setPreviousIsSaved] = React.useState(isSaved);
  if (isSaved !== previousIsSaved) {
    setPreviousIsSaved(isSaved);
    setSaved(isSaved);
  }

  const handleToggleSaved = async () => {
    if (isTogglingSaved || !canToggleSaved) return;

    setIsTogglingSaved(true);

    try {
      if (saved) {
        await (onRemove ?? removeFromWatchlist)(movie.movie_pk);
      } else {
        await (onAdd ?? addToWatchlist)(movie.movie_pk);
      }

      setSaved((current) => !current);
    } catch {
      showAlert(
        saved ? "Could not remove the movie" : "Could not save the movie",
        "Please try again later.",
      );
    } finally {
      setIsTogglingSaved(false);
    }
  };

  return (
    <View style={styles.column}>
      <Pressable
        style={styles.icon}
        onPress={handleToggleSaved}
        disabled={isTogglingSaved || !canToggleSaved}
        accessibilityRole="button"
        accessibilityLabel={
          canToggleSaved
            ? saved
              ? "Remove from watchlist"
              : "Save movie"
            : "Watchlist status is unavailable"
        }
        accessibilityState={{
          selected: saved,
          disabled: isTogglingSaved || !canToggleSaved,
        }}
      >
        <MaterialIcons
          name={saved ? "bookmark" : "bookmark-outline"}
          size={24}
          color="black"
        />
      </Pressable>

      <Link
        href={{
          pathname: "/movies/[id]",
          params: { id: movie.movie_pk },
        }}
        asChild
      >
        <Pressable style={styles.card} accessibilityLabel={movie.movie_title}>
          {posterUrl ? (
            <Image
              source={{ uri: posterUrl }}
              contentFit="cover"
              recyclingKey={movie.movie_pk}
              style={styles.poster}
            />
          ) : (
            <View style={[styles.poster, styles.placeholder]}>
              <Text>No poster</Text>
            </View>
          )}

          <View style={styles.info}>
            {genres.length > 0 ? (
              <View style={styles.genres}>
                {genres.map((genre) => (
                  <Text key={genre.genre_pk} style={styles.genre}>
                    {genre.genre_name}
                  </Text>
                ))}
              </View>
            ) : null}

            <Text style={styles.title} numberOfLines={2}>
              {movie.movie_title}
            </Text>

            {/* Average rating. Vises ikke, når backend ikke har sendt en rating med (watchlisten). */}
            {movie.averageRating !== undefined && (
              <View style={styles.ratingContainer}>
                {movie.averageRating !== null ? (
                  <>
                    <MaterialIcons name="star" size={17} color="#F5B544" />
                    <Text style={styles.rating}>
                      {movie.averageRating.toFixed(1)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.noRating}>No rating</Text>
                )}
              </View>
            )}
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 4,
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 1,
  },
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
  genres: {
    flexDirection: "row",
    flexWrap: "wrap",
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
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  rating: {
    color: "#171A20",
    fontSize: 14,
    fontWeight: "600",
  },
  noRating: {
    color: "#858B94",
    fontSize: 12,
  },
});
