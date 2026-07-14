import { StyleSheet } from "react-native";
import { useAnimatedStyle, withTiming } from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { PressableScale } from "@/components/ui/pressable-scale";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/contexts/theme-context";

interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function FilterChip({ label, selected, onPress }: FilterChipProps) {
  const { colors } = useAppTheme();

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(selected ? colors.primary : colors.surface, {
      duration: 180,
    }),
    borderColor: withTiming(selected ? colors.primary : colors.border, {
      duration: 180,
    }),
  }));

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.93}
      style={[styles.chip, animatedStyle]}
    >
      <ThemedText
        style={[
          styles.label,
          { color: selected ? colors.surface : colors.text },
        ]}
      >
        {label}
      </ThemedText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    marginRight: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
});
