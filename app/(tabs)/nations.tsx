import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { Pressable, type LayoutChangeEvent, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { EmptyState } from "@/components/ui/empty-state";
import { FlagCard } from "@/components/ui/flag-card";
import { LoadingSkeletonGrid } from "@/components/ui/loading-skeleton";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SearchBar } from "@/components/ui/search-bar";
import { getFlagUrl } from "@/constants/country-flags";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { fetchAreas, type AreaItem } from "@/services/meal-db";

export default function NationsScreen() {
  const { colors } = useAppTheme();

  const [areas, setAreas] = useState<AreaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gridWidth, setGridWidth] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const columns = 3;
  const cardWidth =
    gridWidth > 0
      ? (gridWidth - Spacing.md * (columns - 1)) / columns
      : undefined;

  function handleGridLayout(event: LayoutChangeEvent) {
    setGridWidth(event.nativeEvent.layout.width);
  }

  useEffect(() => {
    let isMounted = true;

    async function loadAreas() {
      try {
        const data = await fetchAreas();
        if (!isMounted) return;
        setAreas(data);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err instanceof Error ? err.message : "Unable to load regions.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void loadAreas();

    return () => {
      isMounted = false;
    };
  }, []);

  function openRegion(area: string, country?: string) {
    router.push({
      pathname: "/region/[area]",
      params: {
        area: encodeURIComponent(area),
        country: encodeURIComponent(country ?? ""),
      },
    });
  }

  function toggleSearch() {
    setSearchOpen((open) => {
      if (open) setSearchQuery("");
      return !open;
    });
  }

  const filteredAreas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return areas;
    return areas.filter((area) => area.strArea.toLowerCase().includes(query));
  }, [areas, searchQuery]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: colors.accentMuted, dark: colors.surfaceElevated }}
      headerImage={
        <Image
          source={{
            uri: "https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg",
          }}
          style={styles.heroImage}
        />
      }
    >
      <ScreenHeader
        title="World Cuisine"
        subtitle="Tap a flag to explore its signature dishes"
        rightAction={
          <Pressable
            onPress={toggleSearch}
            style={[styles.searchButton, { backgroundColor: colors.surfaceElevated }]}
          >
            <Ionicons
              name={searchOpen ? "close" : "search"}
              size={20}
              color={colors.text}
            />
          </Pressable>
        }
      />

      {searchOpen ? (
        <Animated.View
          entering={FadeInDown.duration(200)}
          exiting={FadeOutUp.duration(150)}
          style={styles.searchWrapper}
        >
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmit={() => {}}
            placeholder="Search a country or region"
          />
        </Animated.View>
      ) : null}

      {error ? (
        <ThemedText style={[styles.error, { color: colors.error }]}>
          {error}
        </ThemedText>
      ) : null}

      {loading ? (
        <LoadingSkeletonGrid count={9} />
      ) : filteredAreas.length > 0 ? (
        <View style={styles.grid} onLayout={handleGridLayout}>
          {filteredAreas.map((area, index) => (
            <FlagCard
              key={area.strArea}
              area={area.strArea}
              flagUrl={area.strCountry ? getFlagUrl(area.strCountry) : undefined}
              index={index}
              width={cardWidth}
              onPress={() => openRegion(area.strArea, area.strCountry)}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          icon="search-outline"
          message="No regions match your search."
        />
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  heroImage: {
    width: "100%",
    height: "100%",
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  searchWrapper: {
    marginBottom: Spacing.lg,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  error: {
    marginBottom: Spacing.sm,
  },
});
