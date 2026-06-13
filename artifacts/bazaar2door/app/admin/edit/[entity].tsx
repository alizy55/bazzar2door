import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { FormInput } from "@/components/FormInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import {
  newDoctorId,
  newProductId,
  newRoomId,
  newTutorId,
  useData,
} from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { api } from "@/lib/apiClient";

export default function EditScreen() {
  const colors = useColors();
  const router = useRouter();
  const { entity, id } = useLocalSearchParams<{ entity: string; id?: string }>();
  const data = useData();

  const existing = useMemo(() => {
    if (!id) return null;
    if (entity === "grocery" || entity === "hotelling")
      return data.products.find((p) => p.id === id) ?? null;
    if (entity === "medicine") return data.medicines.find((m) => m.id === id) ?? null;
    if (entity === "doctors") return data.doctors.find((d) => d.id === id) ?? null;
    if (entity === "tutors") return data.tutors.find((t) => t.id === id) ?? null;
    return null;
  }, [entity, id, data]);

  const [name, setName] = useState((existing as any)?.name ?? "");
  const [description, setDescription] = useState((existing as any)?.description ?? "");
  const [subCategory, setSubCategory] = useState(
    (existing as any)?.subCategory ??
      (entity === "grocery"
        ? "Food"
        : entity === "hotelling"
        ? "Desi Food"
        : entity === "medicine"
        ? "Pharmacy"
        : "")
  );
  const [price, setPrice] = useState(String((existing as any)?.price ?? ""));
  const [unit, setUnit] = useState((existing as any)?.unit ?? "piece");
  const [stock, setStock] = useState(String((existing as any)?.stock ?? "100"));
  const [imageUrl, setImageUrl] = useState<string>((existing as any)?.imageUrl ?? "");
  const [imageLoading, setImageLoading] = useState(false);

  const [roomType, setRoomType] = useState((existing as any)?.type ?? "Standard");
  const [pricePerNight, setPricePerNight] = useState(String((existing as any)?.pricePerNight ?? ""));
  const [capacity, setCapacity] = useState(String((existing as any)?.capacity ?? "2"));

  const [specialty, setSpecialty] = useState((existing as any)?.specialty ?? "");
  const [hospital, setHospital] = useState((existing as any)?.hospital ?? "");
  const [experienceYears, setExperienceYears] = useState(String((existing as any)?.experienceYears ?? ""));
  const [fee, setFee] = useState(String((existing as any)?.fee ?? ""));
  const [availableDays, setAvailableDays] = useState((existing as any)?.availableDays ?? "Mon-Sat");
  const [availableTime, setAvailableTime] = useState((existing as any)?.availableTime ?? "9:00 AM - 1:00 PM");

  const [subject, setSubject] = useState((existing as any)?.subject ?? "");
  const [grade, setGrade] = useState((existing as any)?.grade ?? "");
  const [hourlyRate, setHourlyRate] = useState(String((existing as any)?.hourlyRate ?? ""));
  const [mode, setMode] = useState((existing as any)?.mode ?? "Online");
  const [rating, setRating] = useState(String((existing as any)?.rating ?? "4.5"));

  const isProduct = entity === "grocery" || entity === "hotelling" || entity === "medicine";

  const pickImage = async () => {
    setImageLoading(true);
    try {
      if (Platform.OS !== "web") {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission needed", "Please allow access to your photo library.");
          setImageLoading(false);
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType.IMAGE,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        if (asset.base64) {
          try {
            const mimeType = asset.mimeType ?? "image/jpeg";
            const uploaded = await api.upload.image(`data:${mimeType};base64,${asset.base64}`, mimeType);
            const base = process.env.EXPO_PUBLIC_API_URL ?? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;
            const fullUrl = uploaded.url.startsWith("http") ? uploaded.url : `${base.replace(/\/api$/, "")}${uploaded.url}`;
            setImageUrl(fullUrl);
          } catch {
            setImageUrl(asset.uri);
          }
        } else {
          setImageUrl(asset.uri);
        }
      }
    } catch {
      Alert.alert("Error", "Could not pick image. Try pasting an image URL instead.");
    }
    setImageLoading(false);
  };

  const titleFor: Record<string, string> = {
    grocery: existing ? "Edit Grocery Item" : "New Grocery Item",
    hotelling: existing ? "Edit Hotelling Item" : "New Hotelling Item",
    medicine: existing ? "Edit Pharmacy Item" : "New Pharmacy Item",
    doctors: existing ? "Edit Doctor" : "New Doctor",
    tutors: existing ? "Edit Tutor" : "New Tutor",
  };

  const save = async () => {
    if (!name.trim()) {
      Alert.alert("Name required");
      return;
    }
    try {
      if (entity === "grocery" || entity === "hotelling") {
        const productId = (existing as any)?.id ?? newProductId();
        await data.saveProduct({
          id: productId,
          category: entity as "grocery" | "hotelling" | "medicine",
          subCategory: subCategory || "Other",
          name,
          description,
          price: Number(price) || 0,
          unit,
          stock: Number(stock) || 0,
          imageUrl: imageUrl || undefined,
        });
      } else if (entity === "medicine") {
        const medId = (existing as any)?.id ?? `med_${Date.now()}`;
        await data.saveMedicine({
          id: medId,
          name,
          substitute0: "", substitute1: "", substitute2: "", substitute3: "", substitute4: "",
          sideEffect0: "", sideEffect1: "", sideEffect2: "", sideEffect3: "", sideEffect4: "",
          sideEffect5: "", sideEffect6: "", sideEffect7: "", sideEffect8: "", sideEffect9: "",
          sideEffect10: "", sideEffect11: "", sideEffect12: "", sideEffect13: "", sideEffect14: "",
          sideEffect15: "", sideEffect16: "", sideEffect17: "", sideEffect18: "", sideEffect19: "",
          sideEffect20: "", sideEffect21: "", sideEffect22: "", sideEffect23: "", sideEffect24: "",
          sideEffect25: "", sideEffect26: "", sideEffect27: "", sideEffect28: "", sideEffect29: "",
          sideEffect30: "", sideEffect31: "", sideEffect32: "", sideEffect33: "", sideEffect34: "",
          sideEffect35: "", sideEffect36: "", sideEffect37: "", sideEffect38: "", sideEffect39: "",
          sideEffect40: "", sideEffect41: "",
          use0: description || "", use1: "", use2: "", use3: "", use4: "", use5: "", use6: "", use7: "", use8: "",
          chemicalClass: "", habitForming: "", therapeuticClass: "", actionClass: "",
          price: Number(price) || 0,
        });
      } else if (entity === "doctors") {
        await data.saveDoctor({
          id: (existing as any)?.id ?? newDoctorId(),
          name,
          specialty,
          hospital,
          experienceYears: Number(experienceYears) || 0,
          fee: Number(fee) || 0,
          availableDays,
          availableTime,
        });
        await data.refreshCatalog();
      } else if (entity === "tutors") {
        await data.saveTutor({
          id: (existing as any)?.id ?? newTutorId(),
          name,
          subject,
          grade,
          experienceYears: Number(experienceYears) || 0,
          hourlyRate: Number(hourlyRate) || 0,
          mode,
          rating: Number(rating) || 0,
        });
        await data.refreshCatalog();
      }
      router.back();
    } catch {
      Alert.alert("Error", "Could not save. Please try again.");
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: titleFor[entity ?? ""] ?? "Edit" }} />

      {isProduct && (
        <>
          <Text style={[styles.label, { color: colors.foreground }]}>Product Image</Text>
          <View style={{ height: 8 }} />
          <View style={[styles.imageSection, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted }]}>
                <Feather name="image" size={32} color={colors.mutedForeground} />
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 6 }}>
                  No image selected
                </Text>
              </View>
            )}
            <View style={styles.imageActions}>
              <Pressable
                onPress={pickImage}
                style={({ pressed }) => [
                  styles.imageBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Feather name="camera" size={15} color="#fff" />
                <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 13, marginLeft: 6 }}>
                  {imageLoading ? "Loading..." : "Pick Image"}
                </Text>
              </Pressable>
              {imageUrl ? (
                <Pressable
                  onPress={() => setImageUrl("")}
                  style={({ pressed }) => [
                    styles.imageBtn,
                    { backgroundColor: colors.destructive, opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <Feather name="trash-2" size={15} color="#fff" />
                  <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 13, marginLeft: 6 }}>
                    Remove
                  </Text>
                </Pressable>
              ) : null}
            </View>
            <View style={{ height: 10 }} />
            <FormInput
              label="Or paste image URL"
              icon="link"
              placeholder="https://..."
              value={imageUrl}
              onChangeText={setImageUrl}
            />
          </View>
          <View style={{ height: 16 }} />
        </>
      )}

      <FormInput label="Name" icon="tag" placeholder="Display name" value={name} onChangeText={setName} />
      <View style={{ height: 12 }} />
      <FormInput label="Description" icon="align-left" placeholder="Short description" value={description} onChangeText={setDescription} multiline />

      {(entity === "grocery" || entity === "hotelling") && (
        <>
          <View style={{ height: 12 }} />
          <Text style={[styles.label, { color: colors.foreground }]}>Sub-category</Text>
          <View style={{ height: 6 }} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {(entity === "grocery"
              ? ["Food", "Cleaning", "Meat", "Beauty Care", "Dairy", "Other"]
              : ["Desi Food", "Fast Food", "BBQ", "Cakes & Bakes", "Sweets", "Drinks", "Tandoor", "Handi", "Soups", "Salads", "Lunch Box", "Other"]
            ).map((opt) => (
              <Pressable
                key={opt}
                onPress={() => setSubCategory(opt)}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: subCategory === opt ? colors.primary : colors.muted,
                  borderWidth: 1,
                  borderColor: subCategory === opt ? colors.primary : colors.border,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Text style={{
                  fontFamily: subCategory === opt ? "Inter_700Bold" : "Inter_400Regular",
                  fontSize: 13,
                  color: subCategory === opt ? "#fff" : colors.foreground,
                }}>
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={{ height: 12 }} />
          <FormInput label="Price (Rs)" icon="dollar-sign" placeholder="0" keyboardType="number-pad" value={price} onChangeText={setPrice} />
          <View style={{ height: 12 }} />
          <FormInput label="Unit" icon="package" placeholder="kg / piece / plate" value={unit} onChangeText={setUnit} />
          <View style={{ height: 12 }} />
          <FormInput label="Stock" icon="layers" placeholder="100" keyboardType="number-pad" value={stock} onChangeText={setStock} />
        </>
      )}
      {entity === "medicine" && (
        <>
          <View style={{ height: 12 }} />
          <FormInput label="Use" icon="heart" placeholder="Fever and pain relief" value={description} onChangeText={setDescription} multiline />
          <View style={{ height: 12 }} />
          <FormInput label="Price (Rs)" icon="dollar-sign" placeholder="0" keyboardType="number-pad" value={price} onChangeText={setPrice} />
          <View style={{ height: 12 }} />
          <FormInput label="Unit" icon="package" placeholder="strip / inhaler / bottle" value={unit} onChangeText={setUnit} />
          <View style={{ height: 12 }} />
          <FormInput label="Stock" icon="layers" placeholder="100" keyboardType="number-pad" value={stock} onChangeText={setStock} />
        </>
      )}

      {entity === "doctors" && (
        <>
          <View style={{ height: 12 }} />
          <FormInput label="Specialty" icon="heart" placeholder="General Physician" value={specialty} onChangeText={setSpecialty} />
          <View style={{ height: 12 }} />
          <FormInput label="Hospital / Clinic" icon="briefcase" placeholder="DHQ Hospital Talagang" value={hospital} onChangeText={setHospital} />
          <View style={{ height: 12 }} />
          <FormInput label="Experience (years)" icon="award" keyboardType="number-pad" value={experienceYears} onChangeText={setExperienceYears} />
          <View style={{ height: 12 }} />
          <FormInput label="Consultation fee (Rs)" icon="dollar-sign" keyboardType="number-pad" value={fee} onChangeText={setFee} />
          <View style={{ height: 12 }} />
          <FormInput label="Available days" icon="calendar" placeholder="Mon-Sat" value={availableDays} onChangeText={setAvailableDays} />
          <View style={{ height: 12 }} />
          <FormInput label="Available time" icon="clock" placeholder="9:00 AM - 1:00 PM" value={availableTime} onChangeText={setAvailableTime} />
        </>
      )}

      {entity === "tutors" && (
        <>
          <View style={{ height: 12 }} />
          <FormInput label="Subject" icon="book" placeholder="Mathematics" value={subject} onChangeText={setSubject} />
          <View style={{ height: 12 }} />
          <FormInput label="Grade / Level" icon="bar-chart" placeholder="Grade 9-12 / O-Level" value={grade} onChangeText={setGrade} />
          <View style={{ height: 12 }} />
          <FormInput label="Experience (years)" icon="award" keyboardType="number-pad" value={experienceYears} onChangeText={setExperienceYears} />
          <View style={{ height: 12 }} />
          <FormInput label="Hourly rate (Rs)" icon="dollar-sign" keyboardType="number-pad" value={hourlyRate} onChangeText={setHourlyRate} />
          <View style={{ height: 12 }} />
          <FormInput label="Mode" icon="wifi" placeholder="Online / Online & Home" value={mode} onChangeText={setMode} />
          <View style={{ height: 12 }} />
          <FormInput label="Rating" icon="star" placeholder="4.5" keyboardType="decimal-pad" value={rating} onChangeText={setRating} />
        </>
      )}

      <View style={{ height: 24 }} />
      <PrimaryButton title={existing ? "Save changes" : "Create"} icon="check" variant="accent" size="lg" onPress={save} />
      <View style={{ height: 12 }} />
      <PrimaryButton title="Cancel" variant="outline" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  label: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  imageSection: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  imagePreview: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
  },
  imagePlaceholder: {
    width: "100%",
    height: 140,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  imageActions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  imageBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
});
