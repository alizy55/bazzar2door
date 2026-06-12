import { Image } from "expo-image";
import React from "react";
import { StyleSheet, View } from "react-native";

interface Props {
  size?: "sm" | "md" | "lg";
  /** Reserved for backward compatibility — the logo image already contains the tagline. */
  showTagline?: boolean;
}

const LOGO = require("../assets/images/logo.png");

export function BrandLogo({ size = "md" }: Props) {
  const width = size === "lg" ? 260 : size === "md" ? 200 : 150;
  // Logo aspect ratio is roughly 4:3
  const height = Math.round(width * 0.75);

  return (
    <View style={styles.container}>
      <Image
        source={LOGO}
        style={{ width, height }}
        contentFit="contain"
        accessibilityLabel="Bazaar2door logo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
