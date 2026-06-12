import { useUser } from "@/context/AppAuthContext";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

type Tab = "orders" | "bookings";

const ORDER_STEPS = ["Pending", "Confirmed", "Out for Delivery", "Delivered"] as const;
type OrderStep = (typeof ORDER_STEPS)[number];

const RIDER_STEPS = ["Pending", "Accepted", "On the Way", "Delivered"] as const;
type RiderStep = (typeof RIDER_STEPS)[number];

function OrderTimeline({ status }: { status: string }) {
  const colors = useColors();

  if (status === "Cancelled") {
    return (
      <View style={[tlStyles.cancelledBadge, { backgroundColor: "#fee2e2", borderColor: "#fca5a5" }]}>
        <Feather name="x-circle" size={14} color="#991b1b" />
        <Text style={{ color: "#991b1b", fontFamily: "Inter_600SemiBold", fontSize: 12, marginLeft: 6 }}>
          Order Cancelled
        </Text>
      </View>
    );
  }

  const currentIdx = ORDER_STEPS.indexOf(status as OrderStep);

  const stepIcons: Record<OrderStep, React.ComponentProps<typeof Feather>["name"]> = {
    Pending: "clock",
    Confirmed: "check-circle",
    "Out for Delivery": "truck",
    Delivered: "home",
  };

  return (
    <View style={tlStyles.wrap}>
      {ORDER_STEPS.map((step, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        const dotColor = done ? "#16a34a" : active ? colors.accent : colors.border;
        const lineColor = done ? "#16a34a" : colors.border;
        const textColor = done || active ? colors.foreground : colors.mutedForeground;

        return (
          <View key={step} style={tlStyles.stepRow}>
            <View style={tlStyles.dotCol}>
              <View
                style={[
                  tlStyles.dot,
                  {
                    backgroundColor: done ? "#16a34a" : active ? colors.accent : colors.background,
                    borderColor: dotColor,
                    borderWidth: done || active ? 0 : 2,
                  },
                ]}
              >
                {(done || active) && (
                  <Feather name={done ? "check" : stepIcons[step as OrderStep]} size={10} color="#fff" />
                )}
              </View>
              {idx < ORDER_STEPS.length - 1 && (
                <View style={[tlStyles.line, { backgroundColor: lineColor }]} />
              )}
            </View>
            <View style={tlStyles.labelCol}>
              <Text style={{ fontFamily: active ? "Inter_700Bold" : "Inter_500Medium", fontSize: 12, color: textColor }}>
                {step}
              </Text>
              {active && (
                <Text style={{ fontFamily: "Inter_400Regular", fontSize: 11, color: colors.accent, marginTop: 1 }}>
                  Current status
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function RiderTimeline({ status }: { status: string }) {
  const colors = useColors();

  if (status === "Cancelled") {
    return (
      <View style={[tlStyles.cancelledBadge, { backgroundColor: "#fee2e2", borderColor: "#fca5a5" }]}>
        <Feather name="x-circle" size={14} color="#991b1b" />
        <Text style={{ color: "#991b1b", fontFamily: "Inter_600SemiBold", fontSize: 12, marginLeft: 6 }}>
          Rider Cancelled
        </Text>
      </View>
    );
  }

  const currentIdx = RIDER_STEPS.indexOf(status as RiderStep);

  const stepIcons: Record<RiderStep, React.ComponentProps<typeof Feather>["name"]> = {
    Pending: "clock",
    Accepted: "user-check",
    "On the Way": "truck",
    Delivered: "check-circle",
  };

  return (
    <View style={tlStyles.wrap}>
      {RIDER_STEPS.map((step, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;
        const dotColor = done ? "#16a34a" : active ? "#f59e0b" : colors.border;
        const lineColor = done ? "#16a34a" : colors.border;
        const textColor = done || active ? colors.foreground : colors.mutedForeground;

        return (
          <View key={step} style={tlStyles.stepRow}>
            <View style={tlStyles.dotCol}>
              <View
                style={[
                  tlStyles.dot,
                  {
                    backgroundColor: done ? "#16a34a" : active ? "#f59e0b" : colors.background,
                    borderColor: dotColor,
                    borderWidth: done || active ? 0 : 2,
                  },
                ]}
              >
                {(done || active) && (
                  <Feather name={done ? "check" : stepIcons[step as RiderStep]} size={10} color="#fff" />
                )}
              </View>
              {idx < RIDER_STEPS.length - 1 && (
                <View style={[tlStyles.line, { backgroundColor: lineColor }]} />
              )}
            </View>
            <View style={tlStyles.labelCol}>
              <Text style={{ fontFamily: active ? "Inter_700Bold" : "Inter_500Medium", fontSize: 12, color: textColor }}>
                {step}
              </Text>
              {active && (
                <Text style={{ fontFamily: "Inter_400Regular", fontSize: 11, color: "#f59e0b", marginTop: 1 }}>
                  Current status
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const tlStyles = StyleSheet.create({
  wrap: { marginTop: 10, paddingLeft: 2 },
  stepRow: { flexDirection: "row", minHeight: 36 },
  dotCol: { width: 24, alignItems: "center" },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  line: { width: 2, flex: 1, marginVertical: 2 },
  labelCol: { flex: 1, paddingLeft: 10, paddingBottom: 8, justifyContent: "center" },
  cancelledBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
  },
});

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { orders, bookings, cancelBooking } = useData();
  const [tab, setTab] = useState<Tab>("orders");

  const userId = user?.id ?? "";
  const myOrders = orders.filter((o) => o.userId === userId);
  const myBookings = bookings.filter((b) => b.userId === userId);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "orders", label: "Orders", count: myOrders.length },
    { key: "bookings", label: "Bookings", count: myBookings.length },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <Text style={{ fontSize: 26, fontFamily: "Inter_700Bold", color: colors.foreground }}>My Activity</Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 }}>
          Track orders & bookings
        </Text>

        <View style={[styles.tabRow, { backgroundColor: colors.muted }]}>
          {tabs.map((t) => (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[
                styles.tabBtn,
                tab === t.key && {
                  backgroundColor: colors.background,
                  shadowColor: "#000",
                  shadowOpacity: 0.06,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 2,
                },
              ]}
            >
              <Text
                style={{
                  color: tab === t.key ? colors.foreground : colors.mutedForeground,
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 12,
                }}
              >
                {t.label} ({t.count})
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 + (Platform.OS === "web" ? 34 : 0) }}
      >
        {tab === "orders" && (
          myOrders.length === 0 ? (
            <EmptyState icon="package" title="No orders yet" message="Place your first order from the home screen" />
          ) : (
            myOrders.map((order) => (
              <View key={order.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.cardHead}>
                  <View>
                    <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15 }}>
                      Order #{order.id.slice(-6).toUpperCase()}
                    </Text>
                    <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </Text>
                  </View>
                  <StatusPill status={order.status} />
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                {order.items.map((it) => (
                  <View key={it.productId} style={styles.lineItem}>
                    <Text style={{ flex: 1, color: colors.foreground, fontFamily: "Inter_500Medium", fontSize: 13 }}>
                      {it.name} × {it.quantity}
                    </Text>
                    <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}>
                      Rs {it.price * it.quantity}
                    </Text>
                  </View>
                ))}

                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.totalRow}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>Total</Text>
                  <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold", fontSize: 16 }}>
                    Rs {order.totalPrice}
                  </Text>
                </View>

                <View style={styles.addressRow}>
                  <Feather name="map-pin" size={14} color={colors.mutedForeground} />
                  <Text style={{ marginLeft: 6, color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, flex: 1 }}>
                    {order.deliveryAddress}
                  </Text>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 12, color: colors.mutedForeground, marginBottom: 4 }}>
                  DELIVERY PROGRESS
                </Text>
                <OrderTimeline status={order.status} />
              </View>
            ))
          )
        )}

        {tab === "bookings" && (
          myBookings.length === 0 ? (
            <EmptyState icon="calendar" title="No bookings yet" message="Book a doctor, tutor, or hotel room to see them here" />
          ) : (
            myBookings.map((b) => (
              <View key={b.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.cardHead}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Feather
                        name={b.type === "doctor" ? "user-plus" : b.type === "tutor" ? "book" : "home"}
                        size={14}
                        color={colors.accent}
                      />
                      <Text style={{ fontFamily: "Inter_500Medium", color: colors.mutedForeground, fontSize: 12, textTransform: "capitalize" }}>
                        {b.type} booking
                      </Text>
                    </View>
                    <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15, marginTop: 4 }}>
                      {b.resourceName}
                    </Text>
                    <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>
                      {b.date}
                    </Text>
                  </View>
                  <StatusPill status={b.status} />
                </View>
                {b.notes ? (
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 8 }}>
                    {b.notes}
                  </Text>
                ) : null}
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.totalRow}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>Amount</Text>
                  <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold", fontSize: 16 }}>
                    Rs {b.totalPrice}
                  </Text>
                </View>
                {b.status !== "Cancelled" && b.status !== "Completed" && (
                  <Pressable onPress={() => cancelBooking(b.id)} style={{ marginTop: 10, alignSelf: "flex-start" }}>
                    <Text style={{ color: colors.destructive, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>
                      Cancel booking
                    </Text>
                  </Pressable>
                )}
              </View>
            ))
          )
        )}

      </ScrollView>
    </View>
  );
}

function StatusPill({ status }: { status: string }) {
  const colors = useColors();
  const map: Record<string, { bg: string; fg: string }> = {
    Processing: { bg: "#fef3c7", fg: "#92400e" },
    "Out for Delivery": { bg: "#dbeafe", fg: "#1e40af" },
    Delivered: { bg: "#dcfce7", fg: "#166534" },
    Completed: { bg: "#dcfce7", fg: "#166534" },
    Cancelled: { bg: "#fee2e2", fg: "#991b1b" },
    Pending: { bg: "#fef3c7", fg: "#92400e" },
    Confirmed: { bg: "#dbeafe", fg: "#1e40af" },
  };
  const c = map[status] ?? { bg: colors.muted, fg: colors.mutedForeground };
  return (
    <View style={{ backgroundColor: c.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 }}>
      <Text style={{ color: c.fg, fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{status}</Text>
    </View>
  );
}

function RiderStatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; fg: string }> = {
    Pending: { bg: "#fef3c7", fg: "#92400e" },
    Accepted: { bg: "#dbeafe", fg: "#1e40af" },
    "On the Way": { bg: "#fef9c3", fg: "#854d0e" },
    Delivered: { bg: "#dcfce7", fg: "#166534" },
    Cancelled: { bg: "#fee2e2", fg: "#991b1b" },
  };
  const c = map[status] ?? { bg: "#f3f4f6", fg: "#374151" };
  return (
    <View style={{ backgroundColor: c.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 }}>
      <Text style={{ color: c.fg, fontFamily: "Inter_600SemiBold", fontSize: 11 }}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 12,
    marginTop: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  card: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  cardHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  divider: { height: 1, marginVertical: 12 },
  lineItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 10,
  },
  bookRiderBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  addrBlock: { gap: 0 },
  addrRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  addrDot: { width: 10, height: 10, borderRadius: 5, marginTop: 14 },
  addrLine: { width: 2, height: 14, marginLeft: 4, marginVertical: 2 },
});
