import { Feather } from "@expo/vector-icons";
import { Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { useData, type Order } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { api } from "@/lib/apiClient";

const ORDER_STATUSES = ["Pending", "Confirmed", "Out for Delivery", "Delivered", "Cancelled"] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: "#92400e",
  Confirmed: "#1e40af",
  "Out for Delivery": "#b45309",
  Delivered: "#166534",
  Cancelled: "#991b1b",
};

const STATUS_BG: Record<OrderStatus, string> = {
  Pending: "#fef3c7",
  Confirmed: "#dbeafe",
  "Out for Delivery": "#fef3c7",
  Delivered: "#dcfce7",
  Cancelled: "#fee2e2",
};

export default function AdminPushNotifications() {
  const colors = useColors();
  const { allOrders, refreshAdminData, updateOrderStatus } = useData();

  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [allUserIds, setAllUserIds] = useState<string[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    refreshAdminData();
    loadAllUsers();
  }, [refreshAdminData]);

  async function loadAllUsers() {
    setLoadingUsers(true);
    try {
      const users = await api.auth.listUsers();
      setAllUserIds(users.map((u) => u.id));
    } catch (e) {
      console.error("Failed to load users", e);
      const fromOrders = [...new Set(allOrders.map((o) => o.userId))];
      setAllUserIds(fromOrders);
    } finally {
      setLoadingUsers(false);
    }
  }

  const displayOrders = [...allOrders].reverse();

  async function handleUpdateOrderStatus(order: Order, status: OrderStatus) {
    setUpdatingOrderId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      await refreshAdminData();
      if (Platform.OS !== "web") {
        Alert.alert("Updated", `Order status set to "${status}" and customer notified.`);
      }
    } catch (e) {
      Alert.alert("Error", "Failed to update status. Try again.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function sendBroadcast() {
    if (!broadcastTitle.trim() || !broadcastMsg.trim()) {
      Alert.alert("Fill all fields", "Please enter a title and message.");
      return;
    }
    const targetIds = allUserIds.length > 0 ? allUserIds : [...new Set(allOrders.map((o) => o.userId))];
    if (targetIds.length === 0) {
      Alert.alert("No users", "There are no customers to notify yet.");
      return;
    }
    setSending(true);
    try {
      await api.notifications.broadcast(targetIds, broadcastTitle.trim(), broadcastMsg.trim(), "general");
      setBroadcastTitle("");
      setBroadcastMsg("");
      if (Platform.OS !== "web") {
        Alert.alert("Sent!", `Notification sent to ${targetIds.length} customer(s).`);
      }
    } catch {
      Alert.alert("Error", "Failed to send broadcast. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: "Send Notifications" }} />

      {/* Broadcast Section */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: "#7c3aed20" }]}>
            <Feather name="send" size={18} color="#7c3aed" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Broadcast Message</Text>
            <Text style={[styles.hint, { color: colors.mutedForeground }]}>
              {loadingUsers
                ? "Loading customers..."
                : `Send a message to all ${allUserIds.length} registered customer(s)`}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 12, gap: 10 }}>
          <View>
            <Text style={[styles.label, { color: colors.foreground }]}>Title</Text>
            <View style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <TextInput
                value={broadcastTitle}
                onChangeText={setBroadcastTitle}
                placeholder="e.g. Special Offer Today!"
                placeholderTextColor={colors.mutedForeground}
                style={{ color: colors.foreground, fontFamily: "Inter_400Regular", fontSize: 14, flex: 1 }}
              />
            </View>
          </View>
          <View>
            <Text style={[styles.label, { color: colors.foreground }]}>Message</Text>
            <View style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, minHeight: 80, alignItems: "flex-start" }]}>
              <TextInput
                value={broadcastMsg}
                onChangeText={setBroadcastMsg}
                placeholder="Type your message here..."
                placeholderTextColor={colors.mutedForeground}
                multiline
                style={{ color: colors.foreground, fontFamily: "Inter_400Regular", fontSize: 14, flex: 1, width: "100%" }}
              />
            </View>
          </View>
          <PrimaryButton
            title={sending ? "Sending..." : `Send to All Customers (${allUserIds.length})`}
            icon="send"
            variant="accent"
            loading={sending}
            onPress={sendBroadcast}
          />
        </View>
      </View>

      <View style={{ height: 20 }} />

      {/* Order Status Section */}
      <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 10 }]}>
        Update Order Status
      </Text>
      <Text style={[styles.hint, { color: colors.mutedForeground, marginBottom: 14 }]}>
        Changing status sends an automatic notification to the customer.
      </Text>

      {displayOrders.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="package" size={32} color={colors.mutedForeground} />
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", marginTop: 10 }}>
            No orders yet
          </Text>
        </View>
      ) : (
        displayOrders.map((order) => (
          <View
            key={order.id}
            style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.orderHead}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>
                  #{order.id.slice(-6).toUpperCase()}
                </Text>
                <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 2 }}>
                  {order.userEmail} · Rs {order.totalPrice} · {order.items.length} item(s)
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: STATUS_BG[order.status as OrderStatus] ?? "#f3f6f1",
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: STATUS_COLORS[order.status as OrderStatus] ?? "#5d6b5f", fontFamily: "Inter_600SemiBold", fontSize: 11 }}>
                  {order.status}
                </Text>
              </View>
            </View>

            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 4, marginBottom: 10 }}>
              {order.deliveryAddress}
            </Text>

            <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, fontSize: 11, marginBottom: 8 }}>
              SET STATUS:
            </Text>
            <View style={styles.statusGrid}>
              {ORDER_STATUSES.map((s) => {
                const isActive = order.status === s;
                const isLoading = updatingOrderId === order.id;
                return (
                  <Pressable
                    key={s}
                    onPress={() => !isLoading && !isActive && handleUpdateOrderStatus(order as any, s)}
                    style={({ pressed }) => [
                      styles.statusBtn,
                      {
                        backgroundColor: isActive ? STATUS_BG[s] : colors.muted,
                        borderColor: isActive ? STATUS_COLORS[s] + "50" : colors.border,
                        opacity: pressed && !isActive ? 0.7 : 1,
                      },
                    ]}
                  >
                    {isActive && <Feather name="check" size={11} color={STATUS_COLORS[s]} />}
                    <Text
                      style={{
                        color: isActive ? STATUS_COLORS[s] : colors.mutedForeground,
                        fontFamily: isActive ? "Inter_700Bold" : "Inter_500Medium",
                        fontSize: 11,
                        marginLeft: isActive ? 4 : 0,
                      }}
                    >
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: { padding: 16, borderRadius: 16, borderWidth: 1 },
  sectionHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  iconBox: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  hint: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17 },
  label: { fontFamily: "Inter_500Medium", fontSize: 13, marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
  },
  orderCard: { padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  orderHead: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  statusBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  empty: {
    padding: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
});
