import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PhoneAuthProvider } from "@/context/AppAuthContext";
import { DataProvider } from "@/context/DataContext";
import { initAboutSettings } from "@/lib/aboutSettings";
import { initPaymentSettings } from "@/lib/paymentSettings";
import { initSiteSettings } from "@/lib/siteSettings";

if (Platform.OS !== "web") {
  SplashScreen.preventAutoHideAsync();
}

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back", headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="category/[type]/index" options={{ headerShown: true, title: "" }} />
      <Stack.Screen name="category/[type]/[sub]" options={{ headerShown: true, title: "" }} />
      <Stack.Screen name="checkout" options={{ headerShown: true, title: "Checkout" }} />
      <Stack.Screen name="book/[type]" options={{ headerShown: true, title: "" }} />
      <Stack.Screen name="product/[id]" options={{ headerShown: true, title: "" }} />
      <Stack.Screen name="profile/edit" options={{ headerShown: true, title: "Edit Profile" }} />
      <Stack.Screen name="about" options={{ headerShown: false }} />
      <Stack.Screen name="admin" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web" && (fontsLoaded || fontError || timedOut)) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, timedOut]);

  useEffect(() => {
    initPaymentSettings();
    initAboutSettings();
    initSiteSettings();
  }, []);

  if (Platform.OS !== "web" && !fontsLoaded && !fontError && !timedOut) return null;

  return (
    <PhoneAuthProvider>
      <SafeAreaProvider>
        <ErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <DataProvider>
                <RootLayoutNav />
              </DataProvider>
            </GestureHandlerRootView>
          </QueryClientProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </PhoneAuthProvider>
  );
}
