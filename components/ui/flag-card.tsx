import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";

interface FlagCardProps {
  area: string;
  flagUrl?: string;
  onPress: () => void;
  index?: number;
  width?: number;
}

export function FlagCard({ area, flagUrl, onPress, index = 0, width }: FlagCardProps) {
  const { colors } = useAppTheme();

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 10) * 40).duration(350)}
      style={[styles.wrapper, width ? { width } : null]}
    >
      <PressableScale
        onPress={onPress}
        scaleTo={0.95}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View
          style={[
            styles.flagWrapper,
            { backgroundColor: colors.accentMuted, borderColor: colors.border },
          ]}
        >
          {flagUrl ? (
            <Image source={{ uri: flagUrl }} style={styles.flagImage} contentFit="cover" />
          ) : (
            <Ionicons name="globe-outline" size={24} color={colors.accent} />
          )}
        </View>
        <ThemedText type="defaultSemiBold" style={styles.label} numberOfLines={1}>
          {area}
        </ThemedText>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "31%",
  },
  card: {
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xs,
  },
  flagWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
  flagImage: {
    width: "100%",
    height: "100%",
  },
  label: {
    fontSize: 13,
    textAlign: "center",
  },
});
