import { Feather } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { PrimaryButton } from "@/components/PrimaryButton";
import { BookingStatus, OrderStatus, useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

const TITLE: Record<string, string> = {
  grocery: "Grocery Products",
  hotelling: "Hotelling Items",
  medicine: "Medicine / Pharmacy",
  doctors: "Doctors",
  tutors: "Online Tutors",
  orders: "Customer Orders",
  bookings: "Customer Bookings",
};

export default function ManageScreen() {
  const colors = useColors();
  const router = useRouter();
  const { entity } = useLocalSearchParams<{ entity: string }>();
  const data = useData();

  const isCRUD = ["grocery", "hotelling", "medicine", "doctors", "tutors"].includes(entity);

  useEffect(() => {
    if (entity === "orders") {
      data.clearNewOrderCount();
      data.refreshAdminData();
    } else if (entity === "bookings") {
      data.refreshAdminData();
    }
  }, [entity]);

  const confirm = (msg: string, onYes: () => void) => {
    if (Platform.OS === "web") {
      onYes();
      return;
    }
    Alert.alert("Confirm", msg, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onYes },
    ]);
  };

  const renderItems = () => {
    if (entity === "medicine") {
      if (data.medicines.length === 0) return <EmptyState icon="plus-square" title="No medicines yet" />;
      return data.medicines.map((m) => (
        <View key={m.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>{m.name}</Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
              Pharmacy record · {m.use0 || "No usage note"}
            </Text>
          </View>
          <RowActions
            onEdit={() => router.push({ pathname: "/admin/edit/[entity]", params: { entity, id: m.id } } as any)}
            onDelete={() => confirm(`Delete ${m.name}?`, () => data.deleteMedicine(m.id))}
          />
        </View>
      ));
    }
    if (entity === "grocery" || entity === "hotelling") {
      const list = data.products.filter((p) => p.category === entity);
      if (list.length === 0) return <EmptyState icon="box" title="No items yet" message="Add your first item using the button above" />;
      return list.map((p) => (
        <View key={p.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>{p.name}</Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
              {p.subCategory} · Rs {p.price}/{p.unit} · Stock {p.stock}
            </Text>
          </View>
          <RowActions
            onEdit={() => router.push({ pathname: "/admin/edit/[entity]", params: { entity, id: p.id } } as any)}
            onDelete={() => confirm(`Delete ${p.name}?`, () => data.deleteProduct(p.id))}
          />
        </View>
      ));
    }
    if (entity === "doctors") {
      if (data.doctors.length === 0) return <EmptyState icon="user" title="No doctors yet" />;
      return data.doctors.map((d) => (
        <View key={d.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>{d.name}</Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
              {d.specialty} · {d.hospital} · Fee Rs {d.fee}
            </Text>
          </View>
          <RowActions
            onEdit={() => router.push({ pathname: "/admin/edit/[entity]", params: { entity, id: d.id } } as any)}
            onDelete={() => confirm(`Delete ${d.name}?`, () => data.deleteDoctor(d.id))}
          />
        </View>
      ));
    }
    if (entity === "tutors") {
      if (data.tutors.length === 0) return <EmptyState icon="book" title="No tutors yet" />;
      return data.tutors.map((t) => (
        <View key={t.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>{t.name}</Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
              {t.subject} · {t.grade} · Rs {t.hourlyRate}/hr
            </Text>
          </View>
          <RowActions
            onEdit={() => router.push({ pathname: "/admin/edit/[entity]", params: { entity, id: t.id } } as any)}
            onDelete={() => confirm(`Delete ${t.name}?`, () => data.deleteTutor(t.id))}
          />
        </View>
      ));
    }
    if (entity === "orders") {
      if (data.allOrders.length === 0) return <EmptyState icon="package" title="No orders yet" />;
      const openMap = (lat: string, lng: string) => {
        const url = `https://www.google.com/maps?q=${lat},${lng}`;
        Linking.openURL(url).catch(() => {});
      };
      const statusColor: Record<OrderStatus, string> = {
        Pending: "#f59e0b",
        Confirmed: "#3b82f6",
        Processing: "#8b5cf6",
        "Out for Delivery": "#f97316",
        Delivered: "#10B981",
        Cancelled: "#ef4444",
      };
      return [...data.allOrders].reverse().map((o) => (
        <View key={o.id} style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ gap: 4, marginBottom: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15 }}>
                #{o.id.slice(-6).toUpperCase()}
              </Text>
              <View style={{ backgroundColor: statusColor[o.status] + "25", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                <Text style={{ color: statusColor[o.status], fontFamily: "Inter_700Bold", fontSize: 11 }}>{o.status}</Text>
              </View>
            </View>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12 }}>
              📱 {o.userEmail}
            </Text>
            <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>
              {o.items.length} items · Rs {o.totalPrice}
            </Text>
            {o.items.map((item: any, i: number) => (
              <Text key={i} style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 11 }}>
                • {item.name} × {item.qty} — Rs {item.price * item.qty}
              </Text>
            ))}
            {!!o.deliveryAddress && (
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 11 }} numberOfLines={2}>
                📍 {o.deliveryAddress}
              </Text>
            )}
            {!!o.phone && (
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 11 }}>
                📞 {o.phone}
              </Text>
            )}
            {o.latitude && o.longitude ? (
              <Pressable
                onPress={() => openMap(o.latitude!, o.longitude!)}
                style={({ pressed }) => [styles.mapBtn, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Feather name="map-pin" size={12} color="#fff" />
                <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 11, marginLeft: 4 }}>
                  View Location on Map
                </Text>
              </Pressable>
            ) : null}
          </View>

          {o.status !== "Delivered" && o.status !== "Cancelled" && (
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <Pressable
                onPress={() => data.updateOrderStatus(o.id, "Confirmed")}
                style={({ pressed }) => [styles.statusBtn, { backgroundColor: "#3b82f6", opacity: pressed ? 0.8 : 1 }]}
              >
                <Feather name="check" size={13} color="#fff" />
                <Text style={styles.statusBtnText}>Confirm</Text>
              </Pressable>
              <Pressable
                onPress={() => data.updateOrderStatus(o.id, "Delivered")}
                style={({ pressed }) => [styles.statusBtn, { backgroundColor: "#10B981", opacity: pressed ? 0.8 : 1 }]}
              >
                <Feather name="package" size={13} color="#fff" />
                <Text style={styles.statusBtnText}>Delivered</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  Alert.alert("Cancel Order", "Are you sure you want to cancel this order?", [
                    { text: "No", style: "cancel" },
                    { text: "Yes, Cancel", style: "destructive", onPress: () => data.updateOrderStatus(o.id, "Cancelled") },
                  ]);
                }}
                style={({ pressed }) => [styles.statusBtn, { backgroundColor: "#ef4444", opacity: pressed ? 0.8 : 1 }]}
              >
                <Feather name="x" size={13} color="#fff" />
                <Text style={styles.statusBtnText}>Cancel</Text>
              </Pressable>
            </View>
          )}
        </View>
      ));
    }
    if (entity === "bookings") {
      if (data.allBookings.length === 0) return <EmptyState icon="calendar" title="No bookings yet" />;
      const next: Record<BookingStatus, BookingStatus> = {
        Pending: "Confirmed",
        Confirmed: "Completed",
        Completed: "Completed",
        Cancelled: "Cancelled",
      };
      return data.allBookings.map((b) => (
        <View key={b.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>
              {b.resourceName}
            </Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
              {b.type} · {b.date} · {b.userEmail} · {b.status}
            </Text>
          </View>
          <View style={{ gap: 6 }}>
            {b.status !== "Completed" && b.status !== "Cancelled" && (
              <PrimaryButton
                title={next[b.status]}
                size="sm"
                fullWidth={false}
                onPress={() => data.updateBookingStatus(b.id, next[b.status])}
              />
            )}
            {b.status !== "Cancelled" && b.status !== "Completed" && (
              <PrimaryButton
                title="Cancel"
                variant="danger"
                size="sm"
                fullWidth={false}
                onPress={() => data.updateBookingStatus(b.id, "Cancelled")}
              />
            )}
          </View>
        </View>
      ));
    }
    return <EmptyState icon="alert-circle" title="Unknown" />;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: TITLE[entity ?? ""] ?? "Manage" }} />
      {isCRUD && (
        <View style={{ padding: 16 }}>
          <PrimaryButton
            title={`Add new ${entity?.replace(/s$/, "")}`}
            icon="plus-circle"
            variant="accent"
            onPress={() => router.push({ pathname: "/admin/edit/[entity]", params: { entity } } as any)}
          />
        </View>
      )}
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: isCRUD ? 0 : 16, paddingBottom: 40 }}>
        {renderItems()}
      </ScrollView>
    </View>
  );
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      <Pressable onPress={onEdit} style={[styles.iconBtn, { borderColor: colors.border }]}>
        <Feather name="edit-2" size={16} color={colors.primary} />
      </Pressable>
      <Pressable onPress={onDelete} style={[styles.iconBtn, { borderColor: colors.border }]}>
        <Feather name="trash-2" size={16} color={colors.destructive} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 10,
  },
  orderCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  statusBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  statusBtnText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  mapBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#10B981",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
