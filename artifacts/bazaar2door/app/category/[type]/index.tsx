import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

const TITLE_FOR: Record<string, string> = {
  grocery: "Grocery",
  hotelling: "Hotelling",
  medicine: "Medicine",
  consultation: "Consultation",
};

const SUBTITLE_FOR: Record<string, string> = {
  grocery: "Choose what you'd like to shop for",
  hotelling: "Pick your craving",
  medicine: "Pharmacy & wellness essentials",
  consultation: "Book a session online",
};

// Color palette per parent category (matches the scenario diagram)
const PALETTE: Record<string, { gradient: [string, string]; icon: React.ComponentProps<typeof Feather>["name"] }> = {
  grocery: { gradient: ["#f59e0b", "#fbbf24"], icon: "shopping-bag" },
  hotelling: { gradient: ["#ea580c", "#f97316"], icon: "coffee" },
  medicine: { gradient: ["#2563eb", "#3b82f6"], icon: "plus-square" },
  consultation: { gradient: ["#7c3aed", "#a855f7"], icon: "users" },
};

const ICON_FOR_SUB: Record<string, React.ComponentProps<typeof Feather>["name"]> = {
  Food: "package",
  Cleaning: "droplet",
  Meat: "shield",
  "Beauty Care": "heart",
  "Desi Food": "coffee",
  "Fast Food": "zap",
  "Cakes & Bakes": "gift",
  Sweets: "star",
  "Lunch Box": "box",
  BBQ: "zap",
  Drinks: "droplet",
  Handi: "disc",
  Salads: "feather",
  Soups: "thermometer",
  Tandoor: "sun",
  Pharmacy: "plus-square",
  "Medical Consultation": "user-plus",
  "Educational Consultation": "book-open",
};

export default function CategoryLanding() {
  const colors = useColors();
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: string }>();
  const { products } = useData();

  const subs = useMemo<string[]>(() => {
    if (type === "consultation") return ["Medical Consultation", "Educational Consultation"];
    if (type === "grocery") return ["Food", "Cleaning", "Meat", "Beauty Care"];
    if (type === "hotelling")
      return ["Desi Food", "Fast Food", "BBQ", "Handi", "Tandoor", "Cakes & Bakes", "Sweets", "Drinks", "Soups", "Salads", "Lunch Box"];
    if (type === "medicine") return ["Pharmacy"];
    // Fallback: derive from products if some custom category was added later
    const set = new Set(products.filter((p) => p.category === type).map((p) => p.subCategory));
    return Array.from(set);
  }, [type, products]);

  if (!type || !TITLE_FOR[type]) {
    return <EmptyState icon="alert-circle" title="Unknown category" />;
  }

  const palette = PALETTE[type] ?? PALETTE.grocery;

  // Count items per sub for product-style categories
  const countFor = (sub: string) => {
    if (type === "consultation") return undefined;
    return products.filter((p) => p.category === type && p.subCategory === sub).length;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: TITLE_FOR[type] }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <LinearGradient colors={palette.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroIcon}>
            <Feather name={palette.icon} size={28} color="#fff" />
          </View>
          <Text style={styles.heroTitle}>{TITLE_FOR[type]}</Text>
          <Text style={styles.heroSubtitle}>{SUBTITLE_FOR[type]}</Text>
        </LinearGradient>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          {type === "consultation" ? "Consultation Type" : "Sub-categories"}
        </Text>

        <View style={styles.grid}>
          {subs.map((sub) => {
            const count = countFor(sub);
            return (
              <Pressable
                key={sub}
                onPress={() =>
                  router.push({ pathname: "/category/[type]/[sub]", params: { type, sub } } as any)
                }
                style={({ pressed }) => [
                  styles.subCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <LinearGradient
                  colors={palette.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.subIcon}
                >
                  <Feather name={ICON_FOR_SUB[sub] ?? "box"} size={22} color="#fff" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15 }}>
                    {sub}
                  </Text>
                  {count !== undefined && (
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        color: colors.mutedForeground,
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {count} {count === 1 ? "item" : "items"} available
                    </Text>
                  )}
                  {count === undefined && (
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        color: colors.mutedForeground,
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {sub === "Medical Consultation" ? "Book a doctor online" : "Book an academic tutor"}
                    </Text>
                  )}
                </View>
                <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 4,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  grid: {
    gap: 10,
  },
  subCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  subIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
