import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

interface RotatingHeroImageProps {
  images: string[];
  intervalMs?: number;
  style?: StyleProp<ViewStyle>;
}

export function RotatingHeroImage({
  images,
  intervalMs = 4500,
  style,
}: RotatingHeroImageProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    if (images.length <= 1) return;

    const id = setInterval(() => {
      setIndex((current) => (current + 1) % images.length);
    }, intervalMs);

    return () => clearInterval(id);
  }, [images, intervalMs]);

  if (images.length === 0) return null;

  return (
    <View style={style}>
      <Animated.View
        key={index}
        entering={FadeIn.duration(700)}
        exiting={FadeOut.duration(700)}
        style={StyleSheet.absoluteFill}
      >
        <Image
          source={{ uri: images[index] }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      </Animated.View>
    </View>
  );
}
