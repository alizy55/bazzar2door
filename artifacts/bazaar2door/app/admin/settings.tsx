import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { FormInput } from "@/components/FormInput";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useColors } from "@/hooks/useColors";
import { getAboutSettings, saveAboutSettings } from "@/lib/aboutSettings";
import { getPaymentSettings, savePaymentSettings } from "@/lib/paymentSettings";
import { getSiteSettings, saveSiteSettings } from "@/lib/siteSettings";
import { WHATSAPP_NUMBER } from "@/constants/colors";
import { api } from "@/lib/apiClient";

export default function AdminSettings() {
  const colors = useColors();
  const router = useRouter();
  const currentPayment = getPaymentSettings();
  const [easypaisaNumber, setEasypaisaNumber] = useState(currentPayment.easypaisaNumber);
  const [jazzcashNumber, setJazzcashNumber] = useState(currentPayment.jazzcashNumber);

  const site = getSiteSettings();
  const [whatsappNumber, setWhatsappNumber] = useState(site.whatsappNumber || WHATSAPP_NUMBER);

  const currentAbout = getAboutSettings();
  const [aboutTitle, setAboutTitle] = useState(currentAbout.title);
  const [aboutDescription, setAboutDescription] = useState(currentAbout.description);
  const [aboutPhone, setAboutPhone] = useState(currentAbout.phone);
  const [aboutAddress, setAboutAddress] = useState(currentAbout.address);
  const [aboutImageUrl, setAboutImageUrl] = useState(site.aboutImageUrl || currentAbout.imageUrl);

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  async function pickImage() {
    if (Platform.OS !== "web") {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Allow photo library access to pick an image.");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (asset.base64) {
        setUploadingImage(true);
        try {
          const mimeType = asset.mimeType ?? "image/jpeg";
          const { url } = await api.upload.image(`data:${mimeType};base64,${asset.base64}`, mimeType);
          const fullUrl = url.startsWith("http") ? url : `https://${process.env.EXPO_PUBLIC_DOMAIN}${url}`;
          setAboutImageUrl(fullUrl);
        } catch {
          Alert.alert("Upload failed", "Could not upload image. Paste a URL below instead.");
        } finally {
          setUploadingImage(false);
        }
      } else if (asset.uri) {
        setAboutImageUrl(asset.uri);
      }
    }
  }

  const save = async () => {
    if (!whatsappNumber.trim()) {
      Alert.alert("Admin WhatsApp number required");
      return;
    }
    setSaving(true);
    try {
      await savePaymentSettings({
        easypaisaNumber: easypaisaNumber.trim(),
        jazzcashNumber: jazzcashNumber.trim(),
      });
      await saveAboutSettings({
        title: aboutTitle.trim() || "Bazaar2Door",
        description: aboutDescription.trim(),
        phone: aboutPhone.trim(),
        address: aboutAddress.trim(),
        imageUrl: aboutImageUrl.trim(),
      });
      await saveSiteSettings({
        whatsappNumber: whatsappNumber.replace(/[^0-9]/g, ""),
        easypaisaNumber: easypaisaNumber.trim(),
        jazzcashNumber: jazzcashNumber.trim(),
        aboutImageUrl: aboutImageUrl.trim(),
        aboutDescription: aboutDescription.trim(),
        aboutAddress: aboutAddress.trim(),
        appTitle: aboutTitle.trim() || "Bazaar2Door",
      });
      setSaving(false);
      if (Platform.OS === "web") {
        router.back();
      } else {
        Alert.alert("Saved", "Settings updated successfully", [
          { text: "OK", onPress: () => router.back() },
        ]);
      }
    } catch (e) {
      setSaving(false);
      Alert.alert("Error", "Failed to save settings. Please try again.");
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: "Admin Settings" }} />

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: colors.primary + "20" }]}>
            <Feather name="shield" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Admin Access</Text>
        </View>
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          The phone number that gets admin access to the dashboard.
        </Text>
        <View style={{ height: 12 }} />
        <FormInput
          label="Admin WhatsApp / Phone Number (with country code, no +)"
          icon="phone-call"
          placeholder="923XXXXXXXXX"
          value={whatsappNumber}
          onChangeText={setWhatsappNumber}
          keyboardType="phone-pad"
        />
        <Text style={[styles.hint, { color: colors.mutedForeground, marginTop: 6 }]}>
          Example: 923279122759  (92 = Pakistan, then your number without 0). Login with this phone number to access admin.
        </Text>
      </View>

      <View style={{ height: 16 }} />

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: "#10B98120" }]}>
            <Feather name="smartphone" size={20} color="#10B981" />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Payment Accounts</Text>
        </View>
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          Customers see these numbers at checkout. Leave blank to hide.
        </Text>

        <View style={{ height: 16 }} />
        <View style={[styles.payBadge, { backgroundColor: "#10B98115", borderColor: "#10B981" }]}>
          <Text style={{ color: "#10B981", fontFamily: "Inter_700Bold", fontSize: 13 }}>EasyPaisa</Text>
        </View>
        <View style={{ height: 8 }} />
        <FormInput
          label="EasyPaisa Account Number"
          icon="phone"
          placeholder="03XX-XXXXXXX"
          keyboardType="phone-pad"
          value={easypaisaNumber}
          onChangeText={setEasypaisaNumber}
        />

        <View style={{ height: 16 }} />
        <View style={[styles.payBadge, { backgroundColor: "#8B5CF615", borderColor: "#8B5CF6" }]}>
          <Text style={{ color: "#8B5CF6", fontFamily: "Inter_700Bold", fontSize: 13 }}>JazzCash</Text>
        </View>
        <View style={{ height: 8 }} />
        <FormInput
          label="JazzCash Account Number"
          icon="phone"
          placeholder="03XX-XXXXXXX"
          keyboardType="phone-pad"
          value={jazzcashNumber}
          onChangeText={setJazzcashNumber}
        />
      </View>

      <View style={{ height: 16 }} />

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <View style={[styles.iconBox, { backgroundColor: "#f59e0b20" }]}>
            <Feather name="info" size={20} color="#f59e0b" />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>About Us Page</Text>
        </View>
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          This text and image appears on the About Bazaar2Door screen.
        </Text>

        <View style={{ height: 16 }} />

        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>App Image</Text>
        <Pressable
          onPress={pickImage}
          disabled={uploadingImage}
          style={({ pressed }) => ({ opacity: pressed || uploadingImage ? 0.7 : 1 })}
        >
          {aboutImageUrl ? (
            <View style={styles.imagePreviewWrap}>
              <Image
                source={{ uri: aboutImageUrl }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <View style={[styles.changeImgOverlay, { backgroundColor: "rgba(0,0,0,0.45)" }]}>
                <Feather name="camera" size={20} color="#fff" />
                <Text style={{ color: "#fff", fontFamily: "Inter_500Medium", fontSize: 12, marginTop: 4 }}>
                  {uploadingImage ? "Uploading..." : "Change"}
                </Text>
              </View>
            </View>
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Feather name="image" size={28} color={colors.mutedForeground} />
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 12, marginTop: 6 }}>
                {uploadingImage ? "Uploading..." : "Tap to pick image from gallery"}
              </Text>
            </View>
          )}
        </Pressable>

        <View style={{ height: 8 }} />
        <FormInput
          label="Or paste image URL"
          icon="link"
          placeholder="https://..."
          value={aboutImageUrl}
          onChangeText={setAboutImageUrl}
        />

        <View style={{ height: 12 }} />
        <FormInput
          label="App Title"
          icon="type"
          placeholder="Bazaar2Door"
          value={aboutTitle}
          onChangeText={setAboutTitle}
        />

        <View style={{ height: 12 }} />
        <FormInput
          label="Description (Roman Urdu / English)"
          icon="file-text"
          placeholder="App ke baare mein likhein..."
          value={aboutDescription}
          onChangeText={setAboutDescription}
          multiline
        />

        <View style={{ height: 12 }} />
        <FormInput
          label="Contact Phone"
          icon="phone"
          placeholder="0327 9122759"
          value={aboutPhone}
          onChangeText={setAboutPhone}
          keyboardType="phone-pad"
        />

        <View style={{ height: 12 }} />
        <FormInput
          label="Address"
          icon="map-pin"
          placeholder="Talagang, District Chakwal..."
          value={aboutAddress}
          onChangeText={setAboutAddress}
        />
      </View>

      <View style={{ height: 24 }} />
      <PrimaryButton title="Save All Settings" icon="save" variant="accent" size="lg" loading={saving} onPress={save} />
      <View style={{ height: 12 }} />
      <PrimaryButton title="Cancel" variant="outline" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  section: { padding: 16, borderRadius: 16, borderWidth: 1 },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 10 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  iconBox: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  hint: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 18 },
  payBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  fieldLabel: { fontFamily: "Inter_500Medium", fontSize: 12, marginBottom: 6 },
  imagePreviewWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    marginBottom: 4,
    alignSelf: "center",
  },
  imagePreview: { width: "100%", height: "100%" },
  changeImgOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholder: {
    height: 100,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
});
