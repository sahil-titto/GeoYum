import type { ReactNode } from "react";
import {
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollViewOffset,
} from "react-native-reanimated";

import { ThemedView } from "@/components/themed-view";
import { useAppTheme } from "@/contexts/theme-context";

const HEADER_HEIGHT = 220;

interface ParallaxScrollViewProps {
  children: ReactNode;
  headerImage?: ReactNode;
  headerBackgroundColor?: { light: string; dark: string };
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
  contentContainerStyle,
}: ParallaxScrollViewProps) {
  const { scheme, colors } = useAppTheme();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollViewOffset(scrollRef);

  const backgroundColor = headerBackgroundColor
    ? headerBackgroundColor[scheme]
    : colors.surfaceElevated;

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollOffset.value,
          [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
          [-HEADER_HEIGHT / 2, 0, HEADER_HEIGHT * 0.75],
        ),
      },
      {
        scale: interpolate(
          scrollOffset.value,
          [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
          [2, 1, 1],
        ),
      },
    ],
  }));

  return (
    <ThemedView style={styles.container}>
      <Animated.ScrollView
        ref={scrollRef}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.contentContainer, contentContainerStyle]}
      >
        {headerImage ? (
          <Animated.View
            style={[styles.header, { backgroundColor }, headerAnimatedStyle]}
          >
            {headerImage}
          </Animated.View>
        ) : null}
        <ThemedView style={styles.body}>{children}</ThemedView>
      </Animated.ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  header: {
    height: HEADER_HEIGHT,
    overflow: "hidden",
  },
  body: {
    padding: 16,
    paddingTop: 8,
  },
});
