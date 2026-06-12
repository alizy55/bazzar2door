import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";

interface Props extends TextInputProps {
  label?: string;
  error?: string | null;
  icon?: React.ComponentProps<typeof Feather>["name"];
  isPassword?: boolean;
}

export function FormInput({ label, error, icon, isPassword, style, ...rest }: Props) {
  const colors = useColors();
  const [hidden, setHidden] = useState<boolean>(!!isPassword);
  const [focused, setFocused] = useState(false);

  const isMultiline = !!rest.multiline;

  return (
    <View style={{ width: "100%" }}>
      {label && (
        <Text
          style={{
            fontFamily: "Inter_500Medium",
            color: colors.foreground,
            fontSize: 13,
            marginBottom: 6,
          }}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          styles.wrap,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.destructive : focused ? colors.primary : colors.border,
            alignItems: isMultiline ? "flex-start" : "center",
            ...(isMultiline ? { minHeight: 90 } : {}),
          },
        ]}
      >
        {icon && (
          <Feather name={icon} size={18} color={colors.mutedForeground} style={{ marginRight: 8, marginTop: isMultiline ? 2 : 0 }} />
        )}
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.mutedForeground}
          style={[
            { flex: 1, fontFamily: "Inter_400Regular", color: colors.foreground, fontSize: 15, paddingVertical: 0 },
            style,
          ]}
        />
        {isPassword && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Feather name={hidden ? "eye" : "eye-off"} size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>
      {error ? (
        <Text style={{ color: colors.destructive, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 4 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
});
