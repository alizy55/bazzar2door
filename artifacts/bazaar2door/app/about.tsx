import { FontAwesome, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import React from "react";
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandLogo } from "@/components/Brand";
import { WHATSAPP_NUMBER } from "@/constants/colors";
import { useColors } from "@/hooks/useColors";
import { useAboutSettings } from "@/lib/aboutSettings";
import { useSiteSettings } from "@/lib/siteSettings";
import { openInstagramProfile } from "@/lib/instagram";
import { openWhatsAppChat } from "@/lib/whatsapp";

export default function AboutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const aboutLocal = useAboutSettings();
  const site = useSiteSettings();
  const about = {
    ...aboutLocal,
    imageUrl: site.aboutImageUrl || aboutLocal.imageUrl,
    description: site.aboutDescription || aboutLocal.description,
    address: site.aboutAddress || aboutLocal.address,
    title: site.appTitle || aboutLocal.title,
  };

  const displayPhone = WHATSAPP_NUMBER.startsWith("92")
    ? "0" + WHATSAPP_NUMBER.slice(2)
    : WHATSAPP_NUMBER;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <LinearGradient
        colors={["#1f7a3a", "#2ea14f"]}
        style={[styles.hero, { paddingTop: insets.top + 16 }]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { top: insets.top + 12 }]}
        >
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>

        {about.imageUrl ? (
          <Image
            source={{ uri: about.imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.logoWrap}>
            <BrandLogo size="lg" />
          </View>
        )}

        <Text style={styles.heroTitle}>{about.title}</Text>
        <Text style={styles.heroSub}>Talagang Ki Apni Delivery App</Text>
      </LinearGradient>

      <View style={{ padding: 20, gap: 16 }}>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="info" size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Hamare Bare Mein</Text>
          </View>
          <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>
            {about.description}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="map-pin" size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Address</Text>
          </View>
          <Text style={[styles.cardBody, { color: colors.mutedForeground }]}>{about.address}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Feather name="layers" size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Hamari Services</Text>
          </View>
          {[
            { icon: "shopping-bag", label: "Grocery", color: "#1f7a3a" },
            { icon: "coffee", label: "Hotelling (Desi & Fast Food)", color: "#ff7a1a" },
            { icon: "plus-square", label: "Medicine & Pharmacy", color: "#1d4ed8" },
            { icon: "users", label: "Doctor & Tutor Consultation", color: "#7c3aed" },
          ].map((item) => (
            <View key={item.label} style={styles.serviceRow}>
              <View style={[styles.serviceIcon, { backgroundColor: item.color + "18" }]}>
                <Feather name={item.icon as any} size={16} color={item.color} />
              </View>
              <Text style={[styles.serviceLabel, { color: colors.foreground }]}>{item.label}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          HAMSE RABTA KAREIN
        </Text>

        <Pressable
          onPress={() => openWhatsAppChat("Hi Bazaar2Door, mujhe kuch poochna tha.")}
          style={({ pressed }) => [
            styles.contactBtn,
            { backgroundColor: "#25D366", opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <FontAwesome name="whatsapp" size={22} color="#fff" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.contactBtnTitle}>WhatsApp</Text>
            <Text style={styles.contactBtnSub}>{displayPhone}</Text>
          </View>
          <Feather name="chevron-right" size={18} color="#ffffff88" style={{ marginLeft: "auto" }} />
        </Pressable>

        <Pressable
          onPress={() => openInstagramProfile("@Bazaar2Door")}
          style={({ pressed }) => [
            styles.contactBtn,
            { backgroundColor: "#E1306C", opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <FontAwesome name="instagram" size={22} color="#fff" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.contactBtnTitle}>Instagram</Text>
            <Text style={styles.contactBtnSub}>@Bazaar2Door</Text>
          </View>
          <Feather name="chevron-right" size={18} color="#ffffff88" style={{ marginLeft: "auto" }} />
        </Pressable>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.versionText, { color: colors.mutedForeground }]}>
            Bazaar2Door © 2025 • Made in Talagang 🇵🇰
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    paddingBottom: 36,
    paddingHorizontal: 20,
  },
  backBtn: {
    position: "absolute",
    left: 18,
    padding: 6,
  },
  heroImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: "#ffffff60",
    marginBottom: 16,
    marginTop: 8,
  },
  logoWrap: {
    marginBottom: 16,
    marginTop: 8,
  },
  heroTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 28,
  },
  heroSub: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  cardBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 20,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 7,
  },
  serviceIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 4,
  },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
  },
  contactBtnTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  contactBtnSub: {
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 1,
  },
  versionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    textAlign: "center",
  },
});
