import { FontAwesome, Feather } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { PrimaryButton } from "@/components/PrimaryButton";
import type { CartItemMeta } from "@/context/DataContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { api } from "@/lib/apiClient";
import { captureAndSendToWhatsApp, openWhatsAppChat } from "@/lib/whatsapp";

const ICON_FOR: Record<string, React.ComponentProps<typeof Feather>["name"]> = {
  grocery: "shopping-bag",
  hotelling: "coffee",
  medicine: "plus-square",
};

function FoodImage({
  uri,
  fallbackIcon,
  colors,
}: {
  uri: string;
  fallbackIcon: React.ComponentProps<typeof Feather>["name"];
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  const [failed, setFailed] = React.useState(false);
  if (failed) {
    return (
      <View style={[styles.thumb, { backgroundColor: colors.muted }]}>
        <Feather name={fallbackIcon} size={28} color={colors.primary} />
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      style={styles.thumb}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function SubCategoryScreen() {
  const colors = useColors();
  const router = useRouter();
  const { type, sub } = useLocalSearchParams<{ type: string; sub: string }>();
  const { products, doctors, tutors, addToCart, updateCartQty, cart, cartMeta } = useData();

  const productCartItems = cart.filter((c) => {
    const meta = cartMeta[c.productId];
    return meta?.category === type;
  });
  const hasProductInCart = productCartItems.length > 0;
  const productCartTotal = productCartItems.reduce((s, c) => {
    const price = cartMeta[c.productId]?.price ?? 0;
    return s + price * c.quantity;
  }, 0);

  function buildProductWhatsAppMsg(category: string, items: Array<{ name: string; quantity: number; price: number; unit: string }>) {
    const emoji = category === "grocery" ? "🛒" : "🍽️";
    const lines = items.map((m, i) => `${i + 1}. ${m.name}  ×${m.quantity}  (Rs ${(m.price * m.quantity).toFixed(0)})`).join("\n");
    const total = items.reduce((s, m) => s + m.price * m.quantity, 0);
    return `${emoji} *${category === "grocery" ? "Grocery" : "Hotelling"} Order — Bazaar2Door*\n\n${lines}\n\n💰 Total: Rs ${total.toFixed(0)}\n📍 Delivery: Talagang`;
  }

  function sendProductOrder() {
    const items = productCartItems.map((c) => ({
      name: cartMeta[c.productId]?.name ?? "Item",
      quantity: c.quantity,
      price: cartMeta[c.productId]?.price ?? 0,
      unit: cartMeta[c.productId]?.unit ?? "piece",
    }));
    openWhatsAppChat(buildProductWhatsAppMsg(type as string, items));
  }

  function sendSingleProduct(name: string, price: number, unit: string, category: string) {
    const emoji = category === "grocery" ? "🛒" : "🍽️";
    openWhatsAppChat(
      `${emoji} *Order — Bazaar2Door*\n\n1. ${name}  ×1  (Rs ${price} per ${unit})\n\n📍 Delivery: Talagang`
    );
  }

  if (type === "medicine") {
    return <MedicineListScreen />;
  }

  if (type === "consultation") {
    const isMedical = sub === "Medical Consultation";
    const list = isMedical ? doctors : tutors;
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ title: sub }} />
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {list.length === 0 && (
            <EmptyState icon="user" title={isMedical ? "No doctors yet" : "No tutors yet"} />
          )}
          {isMedical &&
            doctors.map((doc) => (
              <View
                key={doc.id}
                style={[styles.bigCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                    <Feather name="user" size={24} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 16 }}>
                      {doc.name}
                    </Text>
                    <Text style={{ color: colors.accent, fontFamily: "Inter_600SemiBold", fontSize: 12, marginTop: 2 }}>
                      {doc.specialty}
                    </Text>
                    <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
                      {doc.hospital} · {doc.experienceYears}+ yrs
                    </Text>
                    <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 6 }}>
                      {doc.availableDays} · {doc.availableTime}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 16 }}>
                    Rs {doc.fee} / consultation
                  </Text>
                  <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                    <Pressable
                      onPress={() =>
                        openWhatsAppChat(
                          `👨‍⚕️ *Doctor Appointment — Bazaar2Door*\n\nDoctor: ${doc.name}\nSpecialty: ${doc.specialty}\nHospital: ${doc.hospital}\nFee: Rs ${doc.fee}/consultation\nAvailable: ${doc.availableDays}\n\n📍 Talagang`
                        )
                      }
                      style={({ pressed }) => [styles.orderBtn, { opacity: pressed ? 0.85 : 1 }]}
                    >
                      <FontAwesome name="whatsapp" size={14} color="#fff" />
                      <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12, marginLeft: 5 }}>Chat</Text>
                    </Pressable>
                    <PrimaryButton
                      title="Book Online"
                      icon="video"
                      variant="accent"
                      size="sm"
                      fullWidth={false}
                      onPress={() =>
                        router.push({ pathname: "/book/[type]", params: { type: "doctor", id: doc.id } } as any)
                      }
                    />
                  </View>
                </View>
              </View>
            ))}
          {!isMedical &&
            tutors.map((tut) => (
              <View
                key={tut.id}
                style={[styles.bigCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
                    <Feather name="book-open" size={24} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 16 }}>
                      {tut.name}
                    </Text>
                    <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 12, marginTop: 2 }}>
                      {tut.subject}
                    </Text>
                    <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
                      {tut.grade} · {tut.experienceYears}+ yrs · {tut.mode}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
                      <Feather name="star" size={12} color={colors.accent} />
                      <Text style={{ marginLeft: 4, color: colors.foreground, fontFamily: "Inter_500Medium", fontSize: 12 }}>
                        {tut.rating.toFixed(1)}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 16 }}>
                    Rs {tut.hourlyRate}/hr
                  </Text>
                  <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                    <Pressable
                      onPress={() =>
                        openWhatsAppChat(
                          `📚 *Tutor Booking — Bazaar2Door*\n\nTutor: ${tut.name}\nSubject: ${tut.subject}\nGrade: ${tut.grade}\nRate: Rs ${tut.hourlyRate}/hr\nMode: ${tut.mode}\n\n📍 Talagang`
                        )
                      }
                      style={({ pressed }) => [styles.orderBtn, { opacity: pressed ? 0.85 : 1 }]}
                    >
                      <FontAwesome name="whatsapp" size={14} color="#fff" />
                      <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12, marginLeft: 5 }}>Chat</Text>
                    </Pressable>
                    <PrimaryButton
                      title="Book Tutor"
                      icon="calendar"
                      variant="accent"
                      size="sm"
                      fullWidth={false}
                      onPress={() =>
                        router.push({ pathname: "/book/[type]", params: { type: "tutor", id: tut.id } } as any)
                      }
                    />
                  </View>
                </View>
              </View>
            ))}
        </ScrollView>
      </View>
    );
  }

  const visible = products.filter((p) => p.category === type && p.subCategory === sub);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: sub }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: hasProductInCart ? 120 : 40 }}>
        {visible.length === 0 && (
          <EmptyState icon="box" title="No items yet" message="Check back soon — items are being added." />
        )}
        {visible.map((p) => {
          const cartItem = cart.find((c) => c.productId === p.id);
          const inCart = !!cartItem;
          return (
            <Pressable
              key={p.id}
              onPress={() => router.push({ pathname: "/product/[id]", params: { id: p.id } } as any)}
              style={({ pressed }) => [
                styles.productRow,
                { backgroundColor: colors.card, borderColor: inCart ? colors.primary : colors.border, opacity: pressed ? 0.92 : 1 },
              ]}
            >
              {p.imageUrl ? (
                <FoodImage
                  uri={p.imageUrl}
                  fallbackIcon={ICON_FOR[type as string] ?? "box"}
                  colors={colors}
                />
              ) : (
                <View style={[styles.thumb, { backgroundColor: colors.muted }]}>
                  <Feather name={ICON_FOR[type as string] ?? "box"} size={28} color={colors.primary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 15 }}>
                  {p.name}
                </Text>
                <Text
                  numberOfLines={2}
                  style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}
                >
                  {p.description}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8, gap: 8 }}>
                  <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 16 }}>
                    Rs {p.price}
                  </Text>
                  <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11 }}>
                    per {p.unit}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                {/* WhatsApp Order button */}
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation?.();
                    sendSingleProduct(p.name, parseFloat(String(p.price)), p.unit, p.category);
                  }}
                  style={({ pressed }) => [styles.orderBtn, { opacity: pressed ? 0.85 : 1 }]}
                >
                  <FontAwesome name="whatsapp" size={13} color="#fff" />
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 11, marginLeft: 4 }}>Order</Text>
                </Pressable>

                {/* Add to cart / qty */}
                {inCart ? (
                  <View style={styles.qtyControls}>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        updateCartQty(p.id, (cartItem?.quantity ?? 1) - 1);
                      }}
                      style={[styles.qtyBtn, { borderColor: colors.border }]}
                      hitSlop={6}
                    >
                      <Feather name="minus" size={14} color={colors.foreground} />
                    </Pressable>
                    <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 14, minWidth: 22, textAlign: "center" }}>
                      {cartItem?.quantity ?? 0}
                    </Text>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        updateCartQty(p.id, (cartItem?.quantity ?? 0) + 1);
                      }}
                      style={[styles.qtyBtn, { borderColor: colors.border }]}
                      hitSlop={6}
                    >
                      <Feather name="plus" size={14} color={colors.foreground} />
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation?.();
                      addToCart(p.id, 1);
                    }}
                    style={({ pressed }) => [
                      styles.addBtn,
                      { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <Feather name="plus" size={16} color="#fff" />
                    <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 12, marginLeft: 4 }}>
                      Add
                    </Text>
                  </Pressable>
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sticky bottom bar when products are in cart */}
      {hasProductInCart && (
        <View
          style={[
            styles.medOrderBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: Platform.OS === "ios" ? 24 : 16,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>
              {productCartItems.reduce((s, c) => s + c.quantity, 0)} item(s) · Rs {productCartTotal.toFixed(0)}
            </Text>
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 2 }}>
              Tap "Send Order" to place via WhatsApp
            </Text>
          </View>
          <Pressable
            onPress={sendProductOrder}
            style={({ pressed }) => [styles.medOrderBtn, { opacity: pressed ? 0.85 : 1 }]}
          >
            <FontAwesome name="whatsapp" size={18} color="#fff" />
            <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13, marginLeft: 6 }}>
              Send Order
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

interface MedProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  category: string;
  subCategory: string;
  stock: number;
}

function buildMedicineWhatsAppMsg(items: Array<{ name: string; quantity: number; price: number }>) {
  const lines = items.map((m, i) => `${i + 1}. ${m.name}  ×${m.quantity}${m.price > 0 ? `  (Rs ${m.price * m.quantity})` : ""}`).join("\n");
  const total = items.reduce((s, m) => s + m.price * m.quantity, 0);
  return `🏥 *Medicine Order — Bazaar2Door*\n\n${lines}\n\n💰 Total: Rs ${total}\n📍 Delivery: Talagang`;
}

function MedicineListScreen() {
  const colors = useColors();
  const { addToCart, cart, updateCartQty, cartMeta } = useData();
  const [query, setQuery] = useState("");
  const [allMeds, setAllMeds] = useState<MedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.products.listByCategory("medicine")
      .then((data) => setAllMeds((data as MedProduct[]).map((r: any) => ({
        id: r.id,
        name: r.name,
        description: r.description ?? "",
        price: parseFloat(r.price) || 0,
        unit: r.unit ?? "strip",
        category: r.category,
        subCategory: r.subCategory ?? r.sub_category ?? "Pharmacy",
        stock: r.stock ?? 100,
      }))))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = query.trim()
    ? allMeds.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()))
    : allMeds;

  const medicineCartItems = cart.filter((c) => {
    const meta = cartMeta[c.productId];
    return meta?.category === "medicine";
  });

  const hasMedInCart = medicineCartItems.length > 0;

  const cartTotal = medicineCartItems.reduce((s, c) => {
    const price = cartMeta[c.productId]?.price ?? 0;
    return s + price * c.quantity;
  }, 0);

  function sendMedicineOrder() {
    const items = medicineCartItems.map((c) => ({
      name: cartMeta[c.productId]?.name ?? "Medicine",
      quantity: c.quantity,
      price: cartMeta[c.productId]?.price ?? 0,
    }));
    openWhatsAppChat(buildMedicineWhatsAppMsg(items));
  }

  function sendSingleMedicine(medName: string, medPrice: number, unit: string) {
    openWhatsAppChat(
      `🏥 *Medicine Order — Bazaar2Door*\n\n1. ${medName}  ×1  (Rs ${medPrice} per ${unit})\n\n📍 Delivery: Talagang`
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: "Medicine / Pharmacy" }} />

      {/* Search bar */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={{ flex: 1, marginLeft: 8, fontFamily: "Inter_400Regular", fontSize: 14, color: colors.foreground }}
            placeholder="Search medicines..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Prescription photo button */}
      <Pressable
        onPress={() => captureAndSendToWhatsApp()}
        style={({ pressed }) => [styles.prescriptionBtn, { opacity: pressed ? 0.85 : 1 }]}
      >
        <Feather name="camera" size={16} color="#fff" />
        <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13, marginLeft: 8 }}>
          Send Prescription Photo to Admin
        </Text>
        <FontAwesome name="whatsapp" size={16} color="#fff" style={{ marginLeft: 6 }} />
      </Pressable>

      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 8, paddingBottom: hasMedInCart ? 120 : 40 }}>
        {loading ? (
          <View style={{ alignItems: "center", paddingTop: 40 }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filtered.length === 0 ? (
          <EmptyState icon="plus-square" title="No Medicines Found" message="Try a different search term." />
        ) : (
          <>
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginBottom: 10 }}>
              {query ? `${filtered.length} results for "${query}"` : `${allMeds.length} medicines available`}
            </Text>

            {filtered.map((med) => {
              const cartItem = cart.find((c) => c.productId === med.id);
              const inCart = !!cartItem;
              return (
                <View
                  key={med.id}
                  style={[
                    styles.medCard,
                    { backgroundColor: colors.card, borderColor: inCart ? colors.primary : colors.border },
                  ]}
                >
                  {/* Header: icon + name + unit badge */}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <View style={[styles.medIcon, { backgroundColor: "#1d4ed8" }]}>
                      <Feather name="plus-square" size={18} color="#fff" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14, lineHeight: 19 }}>
                        {med.name}
                      </Text>
                      <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 1 }}>
                        per {med.unit}
                      </Text>
                    </View>
                    {inCart && (
                      <View style={[styles.badge, { backgroundColor: colors.primary + "20" }]}>
                        <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.primary, fontSize: 10 }}>In Cart</Text>
                      </View>
                    )}
                  </View>

                  {/* Price + buttons row */}
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12, gap: 8 }}>
                    {/* Price */}
                    <View style={[styles.priceTag, { backgroundColor: "#1d4ed812", borderColor: "#3b82f630" }]}>
                      <Feather name="tag" size={12} color="#1d4ed8" />
                      <Text style={{ fontFamily: "Inter_700Bold", color: "#1d4ed8", fontSize: 15, marginLeft: 5 }}>
                        Rs {med.price}
                      </Text>
                    </View>

                    {/* Action buttons */}
                    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                      {/* Order via WhatsApp */}
                      <Pressable
                        onPress={() => sendSingleMedicine(med.name, med.price, med.unit)}
                        style={({ pressed }) => [styles.orderBtn, { opacity: pressed ? 0.85 : 1 }]}
                      >
                        <FontAwesome name="whatsapp" size={14} color="#fff" />
                        <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12, marginLeft: 5 }}>
                          Order
                        </Text>
                      </Pressable>

                      {/* Add to Cart / qty */}
                      {inCart ? (
                        <View style={styles.qtyControls}>
                          <Pressable
                            onPress={() => updateCartQty(med.id, cartItem.quantity - 1)}
                            style={[styles.qtyBtn, { borderColor: colors.border }]}
                            hitSlop={6}
                          >
                            <Feather name="minus" size={14} color={colors.foreground} />
                          </Pressable>
                          <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 14, minWidth: 22, textAlign: "center" }}>
                            {cartItem.quantity}
                          </Text>
                          <Pressable
                            onPress={() => updateCartQty(med.id, cartItem.quantity + 1)}
                            style={[styles.qtyBtn, { borderColor: colors.border }]}
                            hitSlop={6}
                          >
                            <Feather name="plus" size={14} color={colors.foreground} />
                          </Pressable>
                        </View>
                      ) : (
                        <Pressable
                          onPress={() => {
                            const meta: CartItemMeta = {
                              name: med.name,
                              price: med.price,
                              unit: med.unit,
                              category: "medicine",
                            };
                            addToCart(med.id, 1, meta);
                          }}
                          style={({ pressed }) => [
                            styles.cartBtn,
                            { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                          ]}
                        >
                          <Feather name="shopping-cart" size={13} color="#fff" />
                          <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12, marginLeft: 5 }}>
                            Add to Cart
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Sticky bottom bar when medicines are in cart */}
      {hasMedInCart && (
        <View
          style={[
            styles.medOrderBar,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              paddingBottom: Platform.OS === "ios" ? 24 : 16,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>
              {medicineCartItems.reduce((s, c) => s + c.quantity, 0)} item(s) · Rs {cartTotal}
            </Text>
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 2 }}>
              Tap "Send Order" to place via WhatsApp
            </Text>
          </View>
          <Pressable
            onPress={sendMedicineOrder}
            style={({ pressed }) => [styles.medOrderBtn, { opacity: pressed ? 0.85 : 1 }]}
          >
            <FontAwesome name="whatsapp" size={18} color="#fff" />
            <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13, marginLeft: 6 }}>
              Send Order
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  productRow: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10,
    gap: 12,
    alignItems: "center",
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bigCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  medCard: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  medHeader: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  medIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    maxWidth: 110,
    alignItems: "center",
  },
  loadMoreBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: 8,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginHorizontal: 16,
    marginBottom: 4,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  priceRequest: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  waBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#25D366",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  medOrderBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 12,
  },
  medOrderBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#25D366",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#25D366",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  prescriptionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1d4ed8",
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 11,
    borderRadius: 12,
    shadowColor: "#1d4ed8",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  priceTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  orderBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#25D366",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  cartBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
});
