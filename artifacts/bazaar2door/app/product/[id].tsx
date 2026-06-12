import { Feather } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

const CATEGORY_ICON: Record<string, React.ComponentProps<typeof Feather>["name"]> = {
  grocery: "shopping-bag",
  hotelling: "coffee",
  medicine: "plus-square",
};

export default function ProductDetailScreen() {
  const colors = useColors();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, cart, addToCart, updateCartQty } = useData();

  const product = products.find((p) => p.id === id);
  const cartItem = cart.find((c) => c.productId === id);
  const [qty, setQty] = useState(cartItem?.quantity ?? 1);

  if (!product) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <Stack.Screen options={{ title: "Product" }} />
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", marginTop: 12 }}>
          Product not found
        </Text>
      </View>
    );
  }

  const inCart = !!cartItem;
  const iconName = CATEGORY_ICON[product.category] ?? "box";

  const handleAddToCart = () => {
    if (inCart) {
      updateCartQty(product.id, qty);
    } else {
      addToCart(product.id, qty);
    }
    if (Platform.OS !== "web") router.back();
    else router.back();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      <Stack.Screen options={{ title: product.name }} />

      {/* Hero */}
      <View style={[styles.hero, { backgroundColor: colors.muted }]}>
        <Feather name={iconName} size={72} color={colors.primary} />
      </View>

      <View style={{ padding: 20 }}>
        {/* Category badge */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <View style={[styles.badge, { backgroundColor: colors.primary + "18" }]}>
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 11 }}>
              {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.accent + "18" }]}>
            <Text style={{ color: colors.accent, fontFamily: "Inter_600SemiBold", fontSize: 11 }}>
              {product.subCategory}
            </Text>
          </View>
        </View>

        <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 22 }}>
          {product.name}
        </Text>

        <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 14, marginTop: 8, lineHeight: 22 }}>
          {product.description || "Fresh and quality product delivered to your doorstep in Talagang."}
        </Text>

        {/* Price + unit */}
        <View style={[styles.priceRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12 }}>Price per {product.unit}</Text>
            <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold", fontSize: 28, marginTop: 2 }}>
              Rs {product.price}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12 }}>Stock available</Text>
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4, gap: 4 }}>
              <Feather
                name={product.stock > 0 ? "check-circle" : "x-circle"}
                size={14}
                color={product.stock > 0 ? "#16a34a" : colors.destructive}
              />
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  color: product.stock > 0 ? "#16a34a" : colors.destructive,
                  fontSize: 13,
                }}
              >
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </Text>
            </View>
          </View>
        </View>

        {/* Quantity selector */}
        <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 14, marginTop: 20, marginBottom: 12 }}>
          Quantity
        </Text>
        <View style={styles.qtyRow}>
          <Pressable
            onPress={() => setQty((q) => Math.max(1, q - 1))}
            style={[styles.qtyBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <Feather name="minus" size={18} color={colors.foreground} />
          </Pressable>
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 20, minWidth: 40, textAlign: "center" }}>
            {qty}
          </Text>
          <Pressable
            onPress={() => setQty((q) => q + 1)}
            style={[styles.qtyBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <Feather name="plus" size={18} color={colors.foreground} />
          </Pressable>
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, marginLeft: 8 }}>
            {product.unit}
          </Text>
          <View style={{ flex: 1 }} />
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.accent, fontSize: 18 }}>
            = Rs {product.price * qty}
          </Text>
        </View>

        {/* Info row */}
        <View style={[styles.infoCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <View style={styles.infoItem}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginLeft: 6 }}>
              Delivery in Talagang
            </Text>
          </View>
          <View style={[styles.infoItem, { marginTop: 8 }]}>
            <Feather name="dollar-sign" size={16} color={colors.primary} />
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginLeft: 6 }}>
              Cash on Delivery
            </Text>
          </View>
          <View style={[styles.infoItem, { marginTop: 8 }]}>
            <Feather name="clock" size={16} color={colors.primary} />
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginLeft: 6 }}>
              WhatsApp order confirmation
            </Text>
          </View>
        </View>

        <View style={{ height: 20 }} />
        <PrimaryButton
          title={inCart ? `Update cart (${qty} ${product.unit})` : `Add to cart — Rs ${product.price * qty}`}
          icon={inCart ? "check" : "shopping-cart"}
          variant="accent"
          size="lg"
          disabled={product.stock === 0}
          onPress={handleAddToCart}
        />
        {inCart && (
          <Pressable
            onPress={() => router.push("/(tabs)/cart")}
            style={({ pressed }) => ({ marginTop: 12, alignItems: "center", opacity: pressed ? 0.7 : 1 })}
          >
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
              View cart →
            </Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCard: {
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
  },
});
