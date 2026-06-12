import { useUser } from "@/context/AppAuthContext";
import { FontAwesome, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandLogo } from "@/components/Brand";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { api } from "@/lib/apiClient";
import { openWhatsAppChat } from "@/lib/whatsapp";

const CATEGORIES = [
  {
    key: "grocery" as const,
    title: "Grocery",
    subtitle: "Food, cleaning, meat & beauty care",
    icon: "shopping-bag" as const,
    gradient: ["#1f7a3a", "#2ea14f"] as const,
  },
  {
    key: "hotelling" as const,
    title: "Hotelling",
    subtitle: "Desi, fast food, cakes, sweets & lunch box",
    icon: "coffee" as const,
    gradient: ["#ff7a1a", "#ff9a3c"] as const,
  },
  {
    key: "medicine" as const,
    title: "Medicine",
    subtitle: "Pharmacy items delivered to your door",
    icon: "plus-square" as const,
    gradient: ["#1d4ed8", "#3b82f6"] as const,
  },
  {
    key: "consultation" as const,
    title: "Consultation",
    subtitle: "Medical doctors & educational tutors",
    icon: "users" as const,
    gradient: ["#7c3aed", "#a855f7"] as const,
  },
];

const CAT_ICON: Record<string, React.ComponentProps<typeof Feather>["name"]> = {
  grocery: "shopping-bag",
  hotelling: "coffee",
  medicine: "plus-square",
  consultation: "users",
};

type MedResult = { id: string; name: string; use0?: string };

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useUser();
  const { doctors, tutors, products, addToCart, cart, updateCartQty, cartMeta } = useData();
  const [query, setQuery] = useState("");
  const [medResults, setMedResults] = useState<MedResult[]>([]);
  const [medLoading, setMedLoading] = useState(false);

  const consultationCount = doctors.length + tutors.length;

  const firstName =
    user?.firstName ||
    user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    "there";

  // Debounced medicine search
  useEffect(() => {
    if (query.trim().length < 2) {
      setMedResults([]);
      return;
    }
    setMedLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await api.medicines.search(query, 1, 5);
        setMedResults((r.data ?? []) as MedResult[]);
      } catch {
        setMedResults([]);
      } finally {
        setMedLoading(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  // Product search (grocery + hotelling)
  const filteredProducts = useMemo(() => {
    if (query.trim().length < 2) return [];
    const q = query.toLowerCase();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subCategory?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [products, query]);

  const filteredDoctors = useMemo(
    () =>
      query.trim().length >= 2
        ? doctors.filter((item) =>
            `${item.name} ${item.specialty ?? ""}`.toLowerCase().includes(query.toLowerCase())
          )
        : [],
    [doctors, query]
  );
  const filteredTutors = useMemo(
    () =>
      query.trim().length >= 2
        ? tutors.filter((item) =>
            `${item.name} ${item.subject ?? ""}`.toLowerCase().includes(query.toLowerCase())
          )
        : [],
    [query, tutors]
  );

  const hasQuery = query.trim().length >= 2;
  const hasResults =
    filteredProducts.length > 0 ||
    medResults.length > 0 ||
    filteredDoctors.length > 0 ||
    filteredTutors.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 + (Platform.OS === "web" ? 34 : 0) }}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={["#fff8e6", "#d8f0d3"]}
          style={[styles.hero, { paddingTop: insets.top + 16 }]}
        >
          <View style={{ alignItems: "center", marginBottom: 14 }}>
            <BrandLogo size="sm" />
          </View>
          <View style={styles.heroRow}>
            <View>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13 }}>
                Hello, {firstName}
              </Text>
              <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 22 }}>
                What would you like today?
              </Text>
            </View>
            <View style={[styles.locBadge, { backgroundColor: "#ffffffaa" }]}>
              <Feather name="map-pin" size={14} color={colors.accent} />
              <Text style={{ marginLeft: 4, fontFamily: "Inter_500Medium", color: colors.foreground, fontSize: 12 }}>
                Talagang
              </Text>
            </View>
          </View>

          <View style={[styles.searchBar, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Feather name="search" size={18} color={colors.mutedForeground} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search grocery, food, medicine, doctors..."
              placeholderTextColor={colors.mutedForeground}
              style={{ flex: 1, marginLeft: 10, color: colors.foreground, fontFamily: "Inter_400Regular" }}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery("")} hitSlop={8}>
                <Feather name="x" size={16} color={colors.mutedForeground} />
              </Pressable>
            )}
          </View>
        </LinearGradient>

        <View style={{ padding: 20 }}>
          {!hasQuery ? (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Browse Categories</Text>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 16 }}>
                Four main sections, all in one place
              </Text>

              <View style={{ gap: 14 }}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat.key}
                    onPress={() => router.push(`/category/${cat.key}` as any)}
                    style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
                  >
                    <LinearGradient
                      colors={cat.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.catCard}
                    >
                      <View style={styles.catIcon}>
                        <Feather name={cat.icon} size={32} color="#fff" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.catTitle}>{cat.title}</Text>
                        <Text style={styles.catSub}>{cat.subtitle}</Text>
                        <View style={styles.catChip}>
                          <Text style={styles.catChipText}>
                            {cat.key === "consultation" ? `${consultationCount} available` : "Open"}
                          </Text>
                        </View>
                      </View>
                      <Feather name="chevron-right" size={28} color="#fff" />
                    </LinearGradient>
                  </Pressable>
                ))}
              </View>

              <View style={{ marginTop: 28 }}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Services</Text>
                <View style={styles.quickRow}>
                  <QuickAction icon="user-plus" label="Book Doctor" onPress={() => router.push("/category/consultation" as any)} />
                  <QuickAction icon="book" label="Book Tutor" onPress={() => router.push("/category/consultation" as any)} />
                  <QuickAction icon="plus-square" label="Order Medicine" onPress={() => router.push("/category/medicine" as any)} />
                </View>

              </View>
            </>
          ) : (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Search Results
              </Text>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, marginBottom: 16 }}>
                Results for "{query}"
              </Text>

              {/* Products (Grocery + Hotelling) */}
              {filteredProducts.length > 0 && (
                <>
                  <Text style={styles.resultGroup}>Grocery & Food</Text>
                  {filteredProducts.map((p) => {
                    const cartItem = cart.find((c) => c.productId === p.id);
                    const inCart = !!cartItem;
                    return (
                      <Pressable
                        key={p.id}
                        onPress={() => router.push({ pathname: "/product/[id]", params: { id: p.id } } as any)}
                        style={({ pressed }) => [
                          styles.resultRow,
                          {
                            backgroundColor: colors.card,
                            borderColor: inCart ? colors.primary : colors.border,
                            opacity: pressed ? 0.88 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.resultIcon,
                            { backgroundColor: p.category === "hotelling" ? "#ff7a1a20" : "#1f7a3a20" },
                          ]}
                        >
                          <Feather
                            name={CAT_ICON[p.category] ?? "box"}
                            size={18}
                            color={p.category === "hotelling" ? "#ff7a1a" : "#1f7a3a"}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 13 }}>
                            {p.name}
                          </Text>
                          <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 1 }}>
                            {p.subCategory} · Rs {p.price}/{p.unit}
                          </Text>
                        </View>
                        {inCart ? (
                          <View style={styles.inlineQty}>
                            <Pressable
                              onPress={(e) => { e.stopPropagation?.(); updateCartQty(p.id, (cartItem?.quantity ?? 1) - 1); }}
                              style={[styles.miniBtn, { borderColor: colors.border }]}
                              hitSlop={4}
                            >
                              <Feather name="minus" size={12} color={colors.foreground} />
                            </Pressable>
                            <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 12, minWidth: 18, textAlign: "center" }}>
                              {cartItem?.quantity ?? 0}
                            </Text>
                            <Pressable
                              onPress={(e) => { e.stopPropagation?.(); updateCartQty(p.id, (cartItem?.quantity ?? 0) + 1); }}
                              style={[styles.miniBtn, { borderColor: colors.border }]}
                              hitSlop={4}
                            >
                              <Feather name="plus" size={12} color={colors.foreground} />
                            </Pressable>
                          </View>
                        ) : (
                          <Pressable
                            onPress={(e) => { e.stopPropagation?.(); addToCart(p.id, 1); }}
                            style={({ pressed }) => [
                              styles.addChip,
                              { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                            ]}
                          >
                            <Feather name="plus" size={13} color="#fff" />
                            <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 11, marginLeft: 3 }}>
                              Add
                            </Text>
                          </Pressable>
                        )}
                      </Pressable>
                    );
                  })}
                </>
              )}

              {/* Medicines */}
              {(medResults.length > 0 || medLoading) && (
                <>
                  <Text style={[styles.resultGroup, { marginTop: filteredProducts.length > 0 ? 14 : 0 }]}>
                    Medicines
                    {medLoading && (
                      <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground }}> (searching...)</Text>
                    )}
                  </Text>
                  {medLoading && medResults.length === 0 ? (
                    <ActivityIndicator size="small" color={colors.primary} style={{ alignSelf: "flex-start", marginBottom: 8 }} />
                  ) : (
                    medResults.map((med) => (
                      <Pressable
                        key={med.id}
                        onPress={() => router.push(`/category/medicine/Pharmacy` as any)}
                        style={({ pressed }) => [
                          styles.resultRow,
                          { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.88 : 1 },
                        ]}
                      >
                        <View style={[styles.resultIcon, { backgroundColor: "#1d4ed820" }]}>
                          <Feather name="activity" size={18} color="#1d4ed8" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 13 }}>
                            {med.name}
                          </Text>
                          <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 1 }}>
                            {med.use0 || "Medicine"} · Price on request
                          </Text>
                        </View>
                        <Pressable
                          onPress={() =>
                            openWhatsAppChat(
                              `🏥 *Medicine Order — Bazaar2Door*\n\n1. ${med.name}  ×1\n\nBraay kiraam price aur availability confirm karein.\n📍 Delivery: Talagang`
                            )
                          }
                          style={({ pressed }) => [
                            styles.addChip,
                            { backgroundColor: "#25D366", opacity: pressed ? 0.85 : 1 },
                          ]}
                        >
                          <FontAwesome name="whatsapp" size={13} color="#fff" />
                          <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 11, marginLeft: 3 }}>
                            Order
                          </Text>
                        </Pressable>
                      </Pressable>
                    ))
                  )}
                </>
              )}

              {/* Doctors */}
              {filteredDoctors.length > 0 && (
                <>
                  <Text style={[styles.resultGroup, { marginTop: 14 }]}>Doctors</Text>
                  {filteredDoctors.slice(0, 3).map((item) => (
                    <ResultRow
                      key={item.id}
                      title={item.name}
                      subtitle={item.specialty ?? "Doctor"}
                      icon="user"
                      iconColor="#7c3aed"
                      onPress={() => router.push(`/category/consultation` as any)}
                    />
                  ))}
                </>
              )}

              {/* Tutors */}
              {filteredTutors.length > 0 && (
                <>
                  <Text style={[styles.resultGroup, { marginTop: 14 }]}>Tutors</Text>
                  {filteredTutors.slice(0, 3).map((item) => (
                    <ResultRow
                      key={item.id}
                      title={item.name}
                      subtitle={item.subject ?? "Tutor"}
                      icon="book-open"
                      iconColor="#7c3aed"
                      onPress={() => router.push(`/category/consultation` as any)}
                    />
                  ))}
                </>
              )}

              {!hasResults && !medLoading && (
                <View style={{ alignItems: "center", paddingVertical: 40 }}>
                  <Feather name="search" size={40} color={colors.mutedForeground} />
                  <Text style={{ fontFamily: "Inter_500Medium", color: colors.mutedForeground, fontSize: 14, marginTop: 12 }}>
                    No results found for "{query}"
                  </Text>
                  <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 6 }}>
                    Try a different keyword
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
      <WhatsAppFab bottom={24} message={`Hi Bazaar2Door, this is ${firstName}. I'd like to ask about an order.`} />
    </View>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickAction,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={{ backgroundColor: colors.secondary, padding: 12, borderRadius: 12 }}>
        <Feather name={icon} size={20} color={colors.accent} />
      </View>
      <Text style={{ marginTop: 8, fontFamily: "Inter_600SemiBold", fontSize: 12, color: colors.foreground, textAlign: "center" }}>
        {label}
      </Text>
    </Pressable>
  );
}

function ResultRow({
  title,
  subtitle,
  icon,
  iconColor,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  iconColor: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.resultRow,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.resultIcon, { backgroundColor: iconColor + "20" }]}>
        <Feather name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 13 }}>{title}</Text>
        <Text style={{ marginTop: 1, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11 }}>
          {subtitle}
        </Text>
      </View>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  locBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 18,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  catCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 18,
    gap: 14,
  },
  catIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  catTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  catSub: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  catChip: {
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  catChipText: {
    color: "#fff",
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  quickRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  resultGroup: {
    marginBottom: 8,
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#555",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 10,
  },
  resultIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineQty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  riderBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f59e0b",
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    gap: 12,
  },
  riderBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  riderIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  riderBannerTitle: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  riderBannerSub: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  miniBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  addChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
});
