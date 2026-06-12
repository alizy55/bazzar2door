import { useUser } from "@/context/AppAuthContext";
import { Feather } from "@expo/vector-icons";
import { FontAwesome } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { Alert, Clipboard, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { FormInput } from "@/components/FormInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { usePaymentSettings } from "@/lib/paymentSettings";
import { openWhatsAppChat } from "@/lib/whatsapp";

type PayMethod = "cod" | "easypaisa" | "jazzcash";

export default function CheckoutScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user } = useUser();
  const { cart, products, cartMeta, cartTotal, placeOrder } = useData();
  const paymentSettings = usePaymentSettings();

  const [phone, setPhone] = useState("");
  const [payMethod, setPayMethod] = useState<PayMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [locationCoords, setLocationCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "detecting" | "granted" | "denied">("idle");

  useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = async () => {
    setLocationStatus("detecting");
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationStatus("denied");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocationCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      setLocationStatus("granted");
    } catch {
      setLocationStatus("denied");
    }
  };

  const items = cart
    .map((item) => {
      const product = products.find((x) => x.id === item.productId);
      if (product) return { ...item, name: product.name, price: product.price, unit: product.unit };
      const meta = cartMeta[item.productId];
      if (meta) return { ...item, name: meta.name, price: meta.price, unit: meta.unit };
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const payMethodLabel: Record<PayMethod, string> = {
    cod: "Cash on Delivery",
    easypaisa: "EasyPaisa",
    jazzcash: "JazzCash",
  };

  const buildAdminWhatsAppMessage = (orderId: string) => {
    const short = orderId.slice(-6).toUpperCase();
    const lines = items
      .map((it, i) => `${i + 1}. ${it.name} ×${it.quantity} — Rs ${(it.price * it.quantity).toFixed(0)}`)
      .join("\n");
    const mapLink = locationCoords
      ? `https://maps.google.com/?q=${locationCoords.latitude},${locationCoords.longitude}`
      : "Location not shared";
    return (
      `🛒 *New Order #${short} — Bazaar2Door*\n\n` +
      `📦 *Items:*\n${lines}\n\n` +
      `💰 *Total:* Rs ${cartTotal}\n` +
      `💳 *Payment:* ${payMethodLabel[payMethod]}\n` +
      `📞 *Customer:* ${phone.trim()}\n` +
      `📍 *Location:* ${mapLink}`
    );
  };

  const submit = async () => {
    if (!phone.trim()) {
      Alert.alert("Phone required", "Please enter your phone number so admin can contact you.");
      return;
    }
    if (payMethod === "easypaisa" && !paymentSettings.easypaisaNumber) {
      Alert.alert("Not available", "EasyPaisa payment is not configured. Please choose another method.");
      return;
    }
    if (payMethod === "jazzcash" && !paymentSettings.jazzcashNumber) {
      Alert.alert("Not available", "JazzCash payment is not configured. Please choose another method.");
      return;
    }

    setSubmitting(true);

    const deliveryAddress = locationCoords
      ? `GPS: ${locationCoords.latitude.toFixed(6)}, ${locationCoords.longitude.toFixed(6)}`
      : "Location not provided";

    const order = await placeOrder({
      userId: user?.id ?? "",
      userEmail: user?.emailAddresses?.[0]?.emailAddress ?? "",
      deliveryAddress,
      area: "GPS Tracked",
      phone: phone.trim(),
      latitude: locationCoords?.latitude?.toString() ?? null,
      longitude: locationCoords?.longitude?.toString() ?? null,
    });
    setSubmitting(false);

    if (order) {
      const waMsg = buildAdminWhatsAppMessage(order.id);

      if (Platform.OS === "web") {
        openWhatsAppChat(waMsg);
        router.replace("/(tabs)/orders");
      } else {
        const payLabel = payMethodLabel[payMethod];
        const payNum =
          payMethod === "easypaisa"
            ? paymentSettings.easypaisaNumber
            : payMethod === "jazzcash"
            ? paymentSettings.jazzcashNumber
            : null;
        const payLine = payNum
          ? `\n\nSend Rs ${cartTotal} to:\n${payLabel}: ${payNum}`
          : `\n\nPayment: ${payLabel}`;

        Alert.alert(
          "Order placed! 🎉",
          `Order #${order.id.slice(-6).toUpperCase()} placed.${payLine}\n\nTap "Notify Admin" to send details via WhatsApp.`,
          [
            {
              text: "Notify Admin via WhatsApp",
              onPress: () => {
                openWhatsAppChat(waMsg);
                router.replace("/(tabs)/orders");
              },
            },
            { text: "Track Order", onPress: () => router.replace("/(tabs)/orders") },
          ]
        );
      }
    }
  };

  const copyNumber = (num: string) => {
    Clipboard.setString(num);
    if (Platform.OS !== "web") Alert.alert("Copied!", `${num} copied to clipboard`);
  };

  const payNum =
    payMethod === "easypaisa"
      ? paymentSettings.easypaisaNumber
      : payMethod === "jazzcash"
      ? paymentSettings.jazzcashNumber
      : null;

  const showEasypaisa = !!paymentSettings.easypaisaNumber;
  const showJazzcash = !!paymentSettings.jazzcashNumber;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: "Checkout" }} />

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Order summary</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {items.map(({ name, price, productId, quantity }) => (
          <View key={productId} style={styles.row}>
            <Text style={{ flex: 1, fontFamily: "Inter_500Medium", color: colors.foreground, fontSize: 13 }}>
              {name} × {quantity}
            </Text>
            <Text style={{ fontFamily: "Inter_500Medium", color: colors.mutedForeground, fontSize: 13 }}>
              Rs {price * quantity}
            </Text>
          </View>
        ))}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.row}>
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground }}>Total</Text>
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary, fontSize: 18 }}>Rs {cartTotal}</Text>
        </View>
      </View>

      <View style={[styles.locationBanner, {
        backgroundColor: locationStatus === "granted"
          ? "#10B98110"
          : locationStatus === "denied"
          ? "#EF444410"
          : colors.card,
        borderColor: locationStatus === "granted"
          ? "#10B981"
          : locationStatus === "denied"
          ? "#EF4444"
          : colors.border,
        marginTop: 20,
      }]}>
        <Feather
          name={locationStatus === "granted" ? "map-pin" : locationStatus === "denied" ? "x-circle" : "loader"}
          size={16}
          color={locationStatus === "granted" ? "#10B981" : locationStatus === "denied" ? "#EF4444" : colors.mutedForeground}
        />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 13 }}>
            {locationStatus === "detecting" && "Detecting your location…"}
            {locationStatus === "granted" && "📍 Location detected — will be sent to admin"}
            {locationStatus === "denied" && "Location not shared"}
            {locationStatus === "idle" && "Detecting location…"}
          </Text>
          <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 2 }}>
            {locationStatus === "granted" && locationCoords
              ? `${locationCoords.latitude.toFixed(5)}, ${locationCoords.longitude.toFixed(5)}`
              : locationStatus === "denied"
              ? "Admin will contact you on WhatsApp for address"
              : "Your GPS location will be shared with admin via WhatsApp"}
          </Text>
        </View>
        {locationStatus === "denied" && (
          <Pressable onPress={detectLocation} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.primary, fontSize: 12 }}>Retry</Text>
          </Pressable>
        )}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>Your contact</Text>
      <View style={{ height: 12 }} />
      <FormInput
        label="Phone number"
        icon="phone"
        placeholder="03XX-XXXXXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />
      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 6 }}>
        Admin will contact you on this number for delivery details
      </Text>

      <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24, marginBottom: 12 }]}>
        Payment method
      </Text>

      <PayOption
        selected={payMethod === "cod"}
        onPress={() => setPayMethod("cod")}
        icon="dollar-sign"
        iconColor={colors.primary}
        iconBg={colors.primary + "20"}
        title="Cash on Delivery"
        subtitle="Pay when your order arrives at your doorstep"
        colors={colors}
      />

      {showEasypaisa && (
        <>
          <View style={{ height: 8 }} />
          <PayOption
            selected={payMethod === "easypaisa"}
            onPress={() => setPayMethod("easypaisa")}
            icon="smartphone"
            iconColor="#10B981"
            iconBg="#10B98120"
            title="EasyPaisa"
            subtitle={`Send payment to: ${paymentSettings.easypaisaNumber}`}
            colors={colors}
          />
        </>
      )}

      {showJazzcash && (
        <>
          <View style={{ height: 8 }} />
          <PayOption
            selected={payMethod === "jazzcash"}
            onPress={() => setPayMethod("jazzcash")}
            icon="zap"
            iconColor="#8B5CF6"
            iconBg="#8B5CF620"
            title="JazzCash"
            subtitle={`Send payment to: ${paymentSettings.jazzcashNumber}`}
            colors={colors}
          />
        </>
      )}

      {payNum && (payMethod === "easypaisa" || payMethod === "jazzcash") && (
        <View style={[styles.payInstructions, { backgroundColor: payMethod === "easypaisa" ? "#10B98110" : "#8B5CF610", borderColor: payMethod === "easypaisa" ? "#10B981" : "#8B5CF6" }]}>
          <Feather name="info" size={16} color={payMethod === "easypaisa" ? "#10B981" : "#8B5CF6"} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 13 }}>
              How to pay via {payMethodLabel[payMethod]}
            </Text>
            <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 4, lineHeight: 18 }}>
              1. Open {payMethodLabel[payMethod]} app{"\n"}
              2. Send{" "}
              <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground }}>Rs {cartTotal}</Text>
              {" "}to this number:
            </Text>
            <Pressable
              onPress={() => copyNumber(payNum)}
              style={({ pressed }) => [styles.copyRow, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={{ fontFamily: "Inter_700Bold", color: payMethod === "easypaisa" ? "#10B981" : "#8B5CF6", fontSize: 16 }}>
                {payNum}
              </Text>
              <Feather name="copy" size={15} color={payMethod === "easypaisa" ? "#10B981" : "#8B5CF6"} style={{ marginLeft: 8 }} />
            </Pressable>
          </View>
        </View>
      )}

      <View style={[styles.whatsappNote, { backgroundColor: "#25D36615", borderColor: "#25D366" }]}>
        <FontAwesome name="whatsapp" size={20} color="#25D366" />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 13 }}>
            WhatsApp notification to admin
          </Text>
          <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>
            After placing order, you can tap "Notify Admin" to send order details + your location directly to admin on WhatsApp
          </Text>
        </View>
      </View>

      <View style={{ height: 24 }} />
      <PrimaryButton
        title={`Place Order — Rs ${cartTotal}`}
        icon="check-circle"
        variant="accent"
        size="lg"
        loading={submitting}
        onPress={submit}
      />
    </ScrollView>
  );
}

function PayOption({
  selected, onPress, icon, iconColor, iconBg, title, subtitle, colors,
}: {
  selected: boolean;
  onPress: () => void;
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  colors: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.payCard,
        {
          backgroundColor: selected ? colors.primary + "08" : colors.muted,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={[styles.payIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground, fontSize: 14 }}>{title}</Text>
        <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>
          {subtitle}
        </Text>
      </View>
      <View
        style={[
          styles.radio,
          {
            borderColor: selected ? colors.primary : colors.border,
            backgroundColor: selected ? colors.primary : "transparent",
          },
        ]}
      >
        {selected && <Feather name="check" size={12} color="#fff" />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  card: { marginTop: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  divider: { height: 1, marginVertical: 10 },
  locationBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  whatsappNote: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  payCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  payIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  payInstructions: {
    marginTop: 12,
    flexDirection: "row",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  copyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 2,
  },
});
