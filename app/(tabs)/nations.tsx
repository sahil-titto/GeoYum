import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { EmptyState } from "@/components/ui/empty-state";
import { FlagCard } from "@/components/ui/flag-card";
import { LoadingSkeletonGrid } from "@/components/ui/loading-skeleton";
import { RotatingHeroImage } from "@/components/ui/rotating-hero-image";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SearchBar } from "@/components/ui/search-bar";
import { getFlagUrl } from "@/constants/country-flags";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";
import { useHeroImages } from "@/hooks/use-hero-images";
import { fetchAreas, type AreaItem } from "@/services/meal-db";

const COLUMNS = 3;

export default function NationsScreen() {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const heroImages = useHeroImages();

  const [areas, setAreas] = useState<AreaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cardWidth = (width - Spacing.lg * 2 - Spacing.md * (COLUMNS - 1)) / COLUMNS;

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
    const matches = query
      ? areas.filter((area) => area.strArea.toLowerCase().includes(query))
      : areas;

    return [...matches].sort((a, b) => {
      const aIsIndia = a.strCountry === "India" ? 0 : 1;
      const bIsIndia = b.strCountry === "India" ? 0 : 1;
      return aIsIndia - bIsIndia;
    });
  }, [areas, searchQuery]);

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={filteredAreas}
        numColumns={COLUMNS}
        keyExtractor={(item) => item.strArea}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <RotatingHeroImage images={heroImages} style={styles.heroImage} />
            <View style={styles.headerBody}>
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

              {loading ? <LoadingSkeletonGrid count={9} /> : null}
            </View>
          </>
        }
        renderItem={({ item, index }) => (
          <FlagCard
            area={item.strArea}
            flagUrl={item.strCountry ? getFlagUrl(item.strCountry) : undefined}
            index={index}
            width={cardWidth}
            onPress={() => openRegion(item.strArea, item.strCountry)}
          />
        )}
        ListEmptyComponent={
          loading ? null : (
            <EmptyState
              icon="search-outline"
              message="No regions match your search."
            />
          )
        }
        removeClippedSubviews
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={5}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: Spacing.xxl,
  },
  columnWrapper: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  heroImage: {
    width: "100%",
    height: 220,
    marginBottom: Spacing.lg,
  },
  headerBody: {
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.lg,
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
  error: {
    marginBottom: Spacing.sm,
  },
});
