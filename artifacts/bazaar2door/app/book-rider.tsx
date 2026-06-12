import { useUser } from "@/context/AppAuthContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function BookRiderScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useUser();
  const { bookRider } = useData();

  const [phone, setPhone] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!user) {
      Alert.alert("Login Required", "Please sign in to book a rider.");
      return;
    }
    if (!phone.trim() || !pickupAddress.trim() || !deliveryAddress.trim()) {
      Alert.alert("Incomplete", "Please fill in phone, pickup, and delivery address.");
      return;
    }

    setLoading(true);
    try {
      await bookRider({
        userId: user.id,
        userEmail: user.emailAddresses?.[0]?.emailAddress ?? "",
        phone: phone.trim(),
        pickupAddress: pickupAddress.trim(),
        deliveryAddress: deliveryAddress.trim(),
        description: description.trim(),
      });
      Alert.alert(
        "Rider Booked!",
        "Your rider request has been submitted. We will contact you shortly.",
        [{ text: "View Tracking", onPress: () => router.replace("/(tabs)/orders") }]
      );
    } catch {
      Alert.alert("Error", "Failed to book rider. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 8, backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Book a Rider</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.infoCard, { backgroundColor: "#dbeafe", borderColor: "#93c5fd" }]}>
          <Feather name="info" size={16} color="#1d4ed8" />
          <Text style={styles.infoText}>
            Book a rider for custom deliveries within Talagang. Delivery fee: Rs 50 per trip.
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Your Phone Number *</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          placeholder="e.g. 0321-1234567"
          placeholderTextColor={colors.mutedForeground}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Pickup Address *</Text>
        <TextInput
          style={[styles.input, styles.multiline, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          placeholder="Where should the rider pick up from?"
          placeholderTextColor={colors.mutedForeground}
          value={pickupAddress}
          onChangeText={setPickupAddress}
          multiline
          numberOfLines={2}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Delivery Address *</Text>
        <TextInput
          style={[styles.input, styles.multiline, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          placeholder="Where should the rider deliver to?"
          placeholderTextColor={colors.mutedForeground}
          value={deliveryAddress}
          onChangeText={setDeliveryAddress}
          multiline
          numberOfLines={2}
        />

        <Text style={[styles.label, { color: colors.mutedForeground }]}>Item Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.multiline, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
          placeholder="What should be picked up or delivered?"
          placeholderTextColor={colors.mutedForeground}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
        />

        <View style={[styles.feeRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="truck" size={18} color={colors.accent} />
          <Text style={[styles.feeLabel, { color: colors.foreground }]}>Delivery Fee</Text>
          <Text style={[styles.feeAmount, { color: colors.primary }]}>Rs 50</Text>
        </View>

        <Pressable
          style={[styles.submitBtn, { backgroundColor: loading ? colors.mutedForeground : colors.primary }, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Feather name="truck" size={18} color="#fff" />
              <Text style={styles.submitText}>Book Rider Now</Text>
            </>
          )}
        </Pressable>

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          After booking, track your rider status in My Activity → Rider tab.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  infoText: { flex: 1, fontFamily: "Inter_400Regular", fontSize: 13, color: "#1d4ed8", lineHeight: 19 },
  label: { fontFamily: "Inter_600SemiBold", fontSize: 13, marginBottom: 6, marginTop: 16 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  multiline: { minHeight: 64, textAlignVertical: "top" },
  feeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
  },
  feeLabel: { flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 15 },
  feeAmount: { fontFamily: "Inter_700Bold", fontSize: 18 },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 20,
  },
  submitText: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 },
  note: { fontFamily: "Inter_400Regular", fontSize: 12, textAlign: "center", marginTop: 14, lineHeight: 18 },
});
