import { useUser } from "@/context/AppAuthContext";
import { AdminOrderBanner } from "@/components/AdminOrderBanner";
import { useData } from "@/context/DataContext";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";

import { useColors } from "@/hooks/useColors";

const POLL_INTERVAL = 15000;

export default function AdminLayout() {
  const colors = useColors();
  const router = useRouter();
  const { phoneUser, isLoaded } = useUser();
  const allowed = phoneUser?.isAdmin === true;
  const { refreshAdminData, newOrderCount, clearNewOrderCount } = useData();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isLoaded && !allowed) {
      router.replace("/(tabs)");
    }
  }, [isLoaded, allowed, router]);

  useEffect(() => {
    if (!allowed) return;
    refreshAdminData();
    intervalRef.current = setInterval(() => {
      refreshAdminData();
    }, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [allowed, refreshAdminData]);

  if (!isLoaded || !allowed) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: true, title: "" }}>
        <Stack.Screen name="index" options={{ title: "Admin Panel" }} />
        <Stack.Screen name="manage/[entity]" options={{ title: "" }} />
        <Stack.Screen name="edit/[entity]" options={{ title: "" }} />
        <Stack.Screen name="settings" options={{ title: "Admin Settings" }} />
        <Stack.Screen name="push-notifications" options={{ title: "Send Notifications" }} />
      </Stack>
      <AdminOrderBanner
        count={newOrderCount}
        onPress={() => {
          clearNewOrderCount();
          router.push({ pathname: "/admin/manage/[entity]", params: { entity: "orders" } } as any);
        }}
        onDismiss={clearNewOrderCount}
      />
    </View>
  );
}
