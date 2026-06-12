import { FontAwesome, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { openWhatsAppChat } from "@/lib/whatsapp";

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { cart, products, cartMeta, updateCartQty, removeFromCart, cartTotal } = useData();

  const allItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        return {
          ...item,
          name: product.name,
          price: product.price,
          unit: product.unit,
          category: product.category,
          isMedicine: false,
        };
      }
      const meta = cartMeta[item.productId];
      if (meta) {
        return {
          ...item,
          name: meta.name,
          price: meta.price,
          unit: meta.unit,
          category: meta.category,
          isMedicine: meta.category === "medicine",
        };
      }
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const regularItems = allItems.filter((i) => !i.isMedicine);
  const medicineItems = allItems.filter((i) => i.isMedicine);

  const regularTotal = regularItems.reduce((s, i) => s + i.price * i.quantity, 0);

  function sendMedicineOrder() {
    if (medicineItems.length === 0) return;
    const lines = medicineItems
      .map((m, i) => `${i + 1}. ${m.name}  ×${m.quantity}${m.price > 0 ? `  (Rs ${m.price * m.quantity})` : ""}`)
      .join("\n");
    const medTotal = medicineItems.filter((m) => m.price > 0).reduce((s, m) => s + m.price * m.quantity, 0);
    const totalLine = medTotal > 0 ? `\n💰 *Total: Rs ${medTotal}*` : "";
    openWhatsAppChat(
      `🏥 *Medicine Order — Bazaar2Door*\n\n${lines}${totalLine}\n\n📍 Delivery: Talagang`
    );
  }

  const isEmpty = allItems.length === 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>My Cart</Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13 }}>
          {allItems.length} {allItems.length === 1 ? "item" : "items"}
        </Text>
      </View>

      {isEmpty ? (
        <EmptyState
          icon="shopping-cart"
          title="Your cart is empty"
          message="Browse our categories and add items to get started"
        />
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 220 + (Platform.OS === "web" ? 34 : 0),
              paddingHorizontal: 20,
            }}
          >
            {/* Regular items */}
            {regularItems.length > 0 && (
              <>
                {regularItems.map(({ name, price, unit, category, productId, quantity }) => (
                  <View
                    key={productId}
                    style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={[styles.thumb, { backgroundColor: colors.muted }]}>
                      <Feather
                        name={category === "hotelling" ? "coffee" : "shopping-bag"}
                        size={22}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 14 }}>
                        {name}
                      </Text>
                      <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>
                        Rs {price} / {unit}
                      </Text>
                      <View style={styles.qtyRow}>
                        <Pressable
                          onPress={() => updateCartQty(productId, quantity - 1)}
                          style={[styles.qtyBtn, { borderColor: colors.border }]}
                        >
                          <Feather name="minus" size={14} color={colors.foreground} />
                        </Pressable>
                        <Text style={{ minWidth: 24, textAlign: "center", fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                          {quantity}
                        </Text>
                        <Pressable
                          onPress={() => updateCartQty(productId, quantity + 1)}
                          style={[styles.qtyBtn, { borderColor: colors.border }]}
                        >
                          <Feather name="plus" size={14} color={colors.foreground} />
                        </Pressable>
                      </View>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 15 }}>
                        Rs {price * quantity}
                      </Text>
                      <Pressable onPress={() => removeFromCart(productId)} style={{ marginTop: 14, padding: 4 }}>
                        <Feather name="trash-2" size={18} color={colors.destructive} />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </>
            )}

            {/* Medicine items section */}
            {medicineItems.length > 0 && (
              <>
                <View style={styles.sectionDivider}>
                  <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
                  <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Medicine Order</Text>
                  <View style={[styles.sectionLine, { backgroundColor: colors.border }]} />
                </View>

                <View style={[styles.medInfoBox, { backgroundColor: "#1d4ed810", borderColor: "#3b82f630" }]}>
                  <Feather name="info" size={14} color="#3b82f6" />
                  <Text style={{ flex: 1, marginLeft: 8, fontFamily: "Inter_400Regular", fontSize: 12, color: "#3b82f6", lineHeight: 18 }}>
                    Tap "Send to Admin" to confirm availability and place your medicine order via WhatsApp.
                  </Text>
                </View>

                {medicineItems.map(({ name, unit, price, productId, quantity }) => (
                  <View
                    key={productId}
                    style={[styles.row, { backgroundColor: colors.card, borderColor: "#3b82f630" }]}
                  >
                    <View style={[styles.thumb, { backgroundColor: "#1d4ed815" }]}>
                      <Feather name="activity" size={22} color="#1d4ed8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 14 }}>
                        {name}
                      </Text>
                      {price > 0 ? (
                        <Text style={{ fontFamily: "Inter_600SemiBold", color: "#1d4ed8", fontSize: 13, marginTop: 2 }}>
                          Rs {price} / {unit}
                        </Text>
                      ) : (
                        <View style={[styles.priceReqBadge, { backgroundColor: "#f59e0b15", borderColor: "#f59e0b40" }]}>
                          <Feather name="tag" size={10} color="#f59e0b" />
                          <Text style={{ fontFamily: "Inter_500Medium", color: "#f59e0b", fontSize: 11, marginLeft: 4 }}>
                            Price on request
                          </Text>
                        </View>
                      )}
                      <View style={styles.qtyRow}>
                        <Pressable
                          onPress={() => updateCartQty(productId, quantity - 1)}
                          style={[styles.qtyBtn, { borderColor: colors.border }]}
                        >
                          <Feather name="minus" size={14} color={colors.foreground} />
                        </Pressable>
                        <Text style={{ minWidth: 24, textAlign: "center", fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                          {quantity}
                        </Text>
                        <Pressable
                          onPress={() => updateCartQty(productId, quantity + 1)}
                          style={[styles.qtyBtn, { borderColor: colors.border }]}
                        >
                          <Feather name="plus" size={14} color={colors.foreground} />
                        </Pressable>
                      </View>
                    </View>
                    <Pressable onPress={() => removeFromCart(productId)} style={{ padding: 4, marginLeft: 4 }}>
                      <Feather name="trash-2" size={18} color={colors.destructive} />
                    </Pressable>
                  </View>
                ))}

                {/* Send medicine order button */}
                <Pressable
                  onPress={sendMedicineOrder}
                  style={({ pressed }) => [styles.sendMedBtn, { opacity: pressed ? 0.85 : 1 }]}
                >
                  <FontAwesome name="whatsapp" size={20} color="#fff" />
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15, marginLeft: 8 }}>
                    Send Medicine Order to Admin
                  </Text>
                </Pressable>
              </>
            )}
          </ScrollView>

          {/* Checkout bar */}
          <View
            style={[
              styles.checkoutBar,
              {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
                paddingBottom: insets.bottom + 80,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              {medicineItems.length > 0 && regularItems.length > 0 && (
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 11, marginBottom: 2 }}>
                  Grocery total (medicines separate)
                </Text>
              )}
              {(() => {
                const medTotal = medicineItems.filter((m) => m.price > 0).reduce((s, m) => s + m.price * m.quantity, 0);
                if (regularItems.length > 0) {
                  return (
                    <>
                      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12 }}>Total Amount</Text>
                      <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 22 }}>Rs {regularTotal}</Text>
                    </>
                  );
                }
                if (medTotal > 0) {
                  return (
                    <>
                      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12 }}>Medicine Total</Text>
                      <Text style={{ color: "#1d4ed8", fontFamily: "Inter_700Bold", fontSize: 22 }}>Rs {medTotal}</Text>
                    </>
                  );
                }
                return (
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12 }}>Send to admin for pricing</Text>
                );
              })()}
            </View>
            {regularItems.length > 0 && (
              <View style={{ flex: 1.2 }}>
                <PrimaryButton
                  title="Checkout"
                  icon="arrow-right"
                  variant="accent"
                  size="lg"
                  onPress={() => router.push("/checkout")}
                />
              </View>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingVertical: 16 },
  headerTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  row: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
    alignItems: "center",
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 6,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkoutBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderTopWidth: 1,
  },
  sectionDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 14,
    gap: 8,
  },
  sectionLine: {
    flex: 1,
    height: 1,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  medInfoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  priceReqBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 4,
  },
  sendMedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#25D366",
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 6,
    marginBottom: 4,
    shadowColor: "#25D366",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
