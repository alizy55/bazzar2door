import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

const SECTIONS = [
  { key: "grocery", title: "Grocery Products", icon: "shopping-bag", desc: "Food, cleaning, meat, beauty care" },
  { key: "hotelling", title: "Hotelling Items", icon: "coffee", desc: "Desi, fast food, cakes, sweets, lunch box" },
  { key: "medicine", title: "Medicine / Pharmacy", icon: "plus-square", desc: "Pharmacy items available for delivery" },
  { key: "doctors", title: "Doctors", icon: "user-plus", desc: "Talagang doctors for online appointments" },
  { key: "tutors", title: "Tutors", icon: "book", desc: "Online tutors for academic subjects" },
  { key: "orders", title: "Customer Orders", icon: "package", desc: "Update order delivery status" },
  { key: "bookings", title: "Customer Bookings", icon: "calendar", desc: "Confirm or update bookings" },
];

export default function AdminHome() {
  const colors = useColors();
  const router = useRouter();
  const { products, doctors, tutors, orders, bookings, allOrders, allBookings, newOrderCount, clearNewOrderCount } = useData();

  const counts: Record<string, number> = {
    grocery: products.filter((p) => p.category === "grocery").length,
    hotelling: products.filter((p) => p.category === "hotelling").length,
    medicine: products.filter((p) => p.category === "medicine").length,
    doctors: doctors.length,
    tutors: tutors.length,
    orders: allOrders.length,
    bookings: allBookings.length,
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={[styles.banner, { backgroundColor: colors.primary }]}>
        <Feather name="shield" size={28} color="#fff" />
        <View style={{ marginLeft: 12, flex: 1 }}>
          <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 18 }}>Admin Dashboard</Text>
          <Text style={{ color: "rgba(255,255,255,0.9)", fontFamily: "Inter_400Regular", fontSize: 12 }}>
            Manage all content shown in the customer app
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/admin/settings" as any)}
          style={({ pressed }) => [styles.settingsBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Feather name="settings" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={{ height: 18 }} />

      {SECTIONS.map((s) => {
        const isOrders = s.key === "orders";
        const hasNew = isOrders && newOrderCount > 0;
        return (
          <Pressable
            key={s.key}
            onPress={() => {
              if (isOrders) clearNewOrderCount();
              router.push({ pathname: "/admin/manage/[entity]", params: { entity: s.key } } as any);
            }}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: colors.card,
                borderColor: hasNew ? "#ef4444" : colors.border,
                borderWidth: hasNew ? 2 : 1,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: hasNew ? "#ef444415" : colors.muted }]}>
              <Feather name={s.icon as any} size={22} color={hasNew ? "#ef4444" : colors.primary} />
              {hasNew && (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>{newOrderCount}</Text>
                </View>
              )}
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <Text style={{ fontFamily: "Inter_700Bold", color: hasNew ? "#ef4444" : colors.foreground, fontSize: 15 }}>{s.title}</Text>
                <View style={{ backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 }}>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 10 }}>{counts[s.key]}</Text>
                </View>
                {hasNew && (
                  <View style={{ backgroundColor: "#ef4444", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 }}>
                    <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 10 }}>+{newOrderCount} New!</Text>
                  </View>
                )}
              </View>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
                {hasNew ? `${newOrderCount} naye order${newOrderCount > 1 ? "s" : ""} aa gaye!` : s.desc}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={hasNew ? "#ef4444" : colors.mutedForeground} />
          </Pressable>
        );
      })}

      <View style={{ height: 8 }} />
      <Pressable
        onPress={() => router.push("/admin/push-notifications" as any)}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <View style={[styles.iconBox, { backgroundColor: "#7c3aed20" }]}>
          <Feather name="send" size={22} color="#7c3aed" />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15 }}>Send Notifications</Text>
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
            Update order status & broadcast messages to customers
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
      </Pressable>

      <View style={{ height: 8 }} />
      <Pressable
        onPress={() => router.push("/admin/settings" as any)}
        style={({ pressed }) => [
          styles.row,
          { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <View style={[styles.iconBox, { backgroundColor: "#10B98115" }]}>
          <Feather name="settings" size={22} color="#10B981" />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15 }}>Admin Settings</Text>
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
            WhatsApp number, payment accounts, About Us page
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
  },
  settingsBtn: {
    padding: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  newBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: "#fff",
  },
  newBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
});
