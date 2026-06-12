import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";

type Variant = "primary" | "accent" | "secondary" | "outline" | "danger";

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: React.ComponentProps<typeof Feather>["name"];
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
}

export function PrimaryButton({
  title,
  onPress,
  variant = "primary",
  icon,
  loading,
  disabled,
  fullWidth = true,
  size = "md",
}: Props) {
  const colors = useColors();

  const palette = {
    primary: { bg: colors.primary, fg: colors.primaryForeground, border: colors.primary },
    accent: { bg: colors.accent, fg: colors.accentForeground, border: colors.accent },
    secondary: { bg: colors.secondary, fg: colors.secondaryForeground, border: colors.secondary },
    outline: { bg: "transparent", fg: colors.primary, border: colors.primary },
    danger: { bg: colors.destructive, fg: colors.destructiveForeground, border: colors.destructive },
  }[variant];

  const sizes = {
    sm: { padV: 10, padH: 14, fs: 13 },
    md: { padV: 14, padH: 18, fs: 15 },
    lg: { padV: 16, padH: 22, fs: 16 },
  }[size];

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={() => {
        if (isDisabled) return;
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          paddingVertical: sizes.padV,
          paddingHorizontal: sizes.padH,
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.content}>
          {icon && <Feather name={icon} size={sizes.fs + 2} color={palette.fg} />}
          <Text style={{ color: palette.fg, fontFamily: "Inter_600SemiBold", fontSize: sizes.fs }}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
});
