import { useUser } from "@/context/AppAuthContext";
import { Feather } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from "react-native";

import { FormInput } from "@/components/FormInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import { BookingType, useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

export default function BookScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user } = useUser();
  const { type, id } = useLocalSearchParams<{ type: BookingType; id: string }>();
  const { doctors, tutors, rooms, createBooking } = useData();

  const resource = useMemo(() => {
    if (type === "doctor") return doctors.find((d) => d.id === id);
    if (type === "tutor") return tutors.find((t) => t.id === id);
    if (type === "room") return rooms.find((r) => r.id === id);
    return null;
  }, [type, id, doctors, tutors, rooms]);

  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [hours, setHours] = useState("1");
  const [nights, setNights] = useState("1");

  if (!resource) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <Stack.Screen options={{ title: "Booking" }} />
        <Text style={{ color: colors.mutedForeground }}>Resource not found</Text>
      </View>
    );
  }

  const title =
    type === "doctor"
      ? "Book Appointment"
      : type === "tutor"
      ? "Book Tutor Session"
      : "Book Room";

  const calcTotal = () => {
    if (type === "doctor") return (resource as any).fee as number;
    if (type === "tutor") return ((resource as any).hourlyRate as number) * (parseInt(hours, 10) || 1);
    if (type === "room") return ((resource as any).pricePerNight as number) * (parseInt(nights, 10) || 1);
    return 0;
  };

  const submit = () => {
    if (!date.trim()) {
      Alert.alert("Date required", "Please enter a preferred date and time");
      return;
    }
    const total = calcTotal();
    const booking = createBooking({
      userId: user?.id ?? "",
      userEmail: user?.emailAddresses?.[0]?.emailAddress ?? "",
      type: type as BookingType,
      resourceId: (resource as any).id,
      resourceName: (resource as any).name,
      date,
      notes,
      totalPrice: total,
    });
    if (Platform.OS === "web") {
      router.replace("/(tabs)/orders");
    } else {
      Alert.alert(
        "Booking confirmed!",
        `Your booking with ${(resource as any).name} on ${date} has been placed.`,
        [{ text: "OK", onPress: () => router.replace("/(tabs)/orders") }]
      );
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
      <Stack.Screen options={{ title }} />

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={[styles.icon, { backgroundColor: colors.primary }]}>
            <Feather
              name={type === "doctor" ? "user-plus" : type === "tutor" ? "book" : "home"}
              size={24}
              color="#fff"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 17 }}>
              {(resource as any).name}
            </Text>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 }}>
              {type === "doctor"
                ? `${(resource as any).specialty} · ${(resource as any).hospital}`
                : type === "tutor"
                ? `${(resource as any).subject} · ${(resource as any).grade}`
                : (resource as any).description}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ height: 18 }} />

      <FormInput
        label={type === "doctor" ? "Preferred date & time" : type === "room" ? "Check-in date" : "Date & time of session"}
        icon="calendar"
        placeholder="e.g. 30 Apr 2026, 5:00 PM"
        value={date}
        onChangeText={setDate}
      />

      {type === "tutor" && (
        <>
          <View style={{ height: 14 }} />
          <FormInput label="Hours per session" icon="clock" placeholder="1" keyboardType="number-pad" value={hours} onChangeText={setHours} />
        </>
      )}
      {type === "room" && (
        <>
          <View style={{ height: 14 }} />
          <FormInput label="Number of nights" icon="moon" placeholder="1" keyboardType="number-pad" value={nights} onChangeText={setNights} />
        </>
      )}

      <View style={{ height: 14 }} />
      <FormInput
        label="Notes (optional)"
        icon="message-square"
        placeholder={type === "doctor" ? "Briefly describe your symptoms" : "Anything we should know"}
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <View style={[styles.totalCard, { backgroundColor: colors.secondary, borderColor: colors.accent }]}>
        <Text style={{ fontFamily: "Inter_500Medium", color: colors.secondaryForeground, fontSize: 13 }}>
          Estimated total
        </Text>
        <Text style={{ fontFamily: "Inter_700Bold", color: colors.accent, fontSize: 24, marginTop: 4 }}>
          Rs {calcTotal()}
        </Text>
      </View>

      <View style={{ height: 18 }} />
      <PrimaryButton title="Confirm Booking" icon="check-circle" variant="accent" size="lg" onPress={submit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderRadius: 14, borderWidth: 1 },
  icon: { width: 56, height: 56, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  totalCard: { marginTop: 20, padding: 16, borderRadius: 14, borderWidth: 1 },
});
