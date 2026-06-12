import { useUser } from "@/context/AppAuthContext";
import { Stack, useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export default function AdminLayout() {
  const colors = useColors();
  const router = useRouter();
  const { phoneUser, isLoaded } = useUser();
  const allowed = phoneUser?.isAdmin === true;

  useEffect(() => {
    if (isLoaded && !allowed) {
      router.replace("/(tabs)");
    }
  }, [isLoaded, allowed, router]);

  if (!isLoaded || !allowed) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: true, title: "" }}>
      <Stack.Screen name="index" options={{ title: "Admin Panel" }} />
      <Stack.Screen name="manage/[entity]" options={{ title: "" }} />
      <Stack.Screen name="edit/[entity]" options={{ title: "" }} />
      <Stack.Screen name="settings" options={{ title: "Admin Settings" }} />
      <Stack.Screen name="push-notifications" options={{ title: "Send Notifications" }} />
    </Stack>
  );
}
