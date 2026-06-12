import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";

interface Props {
  icon: React.ComponentProps<typeof Feather>["name"];
  title: string;
  message?: string;
}

export function EmptyState({ icon, title, message }: Props) {
  const colors = useColors();
  return (
    <View style={styles.container}>
      <View style={[styles.iconBg, { backgroundColor: colors.muted }]}>
        <Feather name={icon} size={32} color={colors.mutedForeground} />
      </View>
      <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 17, color: colors.foreground, marginTop: 16 }}>
        {title}
      </Text>
      {message && (
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: colors.mutedForeground,
            marginTop: 6,
            textAlign: "center",
            maxWidth: 280,
          }}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  iconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
