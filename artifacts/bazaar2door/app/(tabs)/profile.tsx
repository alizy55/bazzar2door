import { useAuth, useUser } from "@/context/AppAuthContext";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useIsAdmin } from "@/lib/admin";
import { openInstagramProfile } from "@/lib/instagram";
import { openWhatsAppChat } from "@/lib/whatsapp";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, phoneUser, updateProfileImage } = useUser();
  const { signOut } = useAuth();
  const [modal, setModal] = useState<"about" | "support" | null>(null);
  const [uploadingPic, setUploadingPic] = useState(false);

  const email = user?.emailAddresses?.[0]?.emailAddress ?? "";
  const admin = useIsAdmin(email);
  const profileImageUrl = user?.imageUrl;

  const handlePickImage = async () => {
    if (!admin || !phoneUser) return;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Allow photo access to change profile picture.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (!asset.base64) {
        Alert.alert("Error", "Could not read image data.");
        return;
      }
      setUploadingPic(true);
      const uploadRes = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: `data:image/jpeg;base64,${asset.base64}`,
          mimeType: "image/jpeg",
        }),
      });
      if (!uploadRes.ok) throw new Error("Upload failed");
      const { url } = await uploadRes.json();
      const fullUrl = process.env.EXPO_PUBLIC_DOMAIN
        ? `https://${process.env.EXPO_PUBLIC_DOMAIN}${url}`
        : url;
      await updateProfileImage(phoneUser.id, fullUrl);
      Alert.alert("Done", "Profile picture updated!");
    } catch (e) {
      Alert.alert("Error", "Failed to update profile picture.");
    } finally {
      setUploadingPic(false);
    }
  };

  const handleSignOut = async () => {
    if (Platform.OS === "web") {
      await signOut();
      router.replace("/(auth)/sign-in");
      return;
    }
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/sign-in");
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: 20 }}>
        <Text style={{ fontSize: 26, fontFamily: "Inter_700Bold", color: colors.foreground }}>Profile</Text>

        <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Pressable onPress={admin ? handlePickImage : undefined} style={{ position: "relative" }}>
            {profileImageUrl ? (
              <Image
                source={{ uri: profileImageUrl }}
                style={[styles.avatar, { borderRadius: 36 }]}
              />
            ) : (
              <View style={[styles.avatar, { backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }]}>
                <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 26 }}>
                  {(user?.firstName?.[0] ?? email[0] ?? "?").toUpperCase()}
                </Text>
              </View>
            )}
            {admin && (
              <View style={[styles.cameraBtn, { backgroundColor: colors.accent }]}>
                <Feather name={uploadingPic ? "loader" : "camera"} size={12} color="#fff" />
              </View>
            )}
          </Pressable>

          <Text style={{ marginTop: 12, color: colors.foreground, fontFamily: "Inter_700Bold", fontSize: 18 }}>
            {user?.firstName || email.split("@")[0]}
          </Text>
          <Text style={{ marginTop: 2, color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13 }}>
            {email}
          </Text>
          {admin && (
            <View style={{ marginTop: 8, flexDirection: "row", alignItems: "center", backgroundColor: colors.accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
              <Feather name="shield" size={12} color="#fff" />
              <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 11, marginLeft: 4 }}>
                ADMIN
              </Text>
            </View>
          )}
        </View>

        <Text style={{ marginTop: 28, marginBottom: 8, color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
          Account
        </Text>
        <ProfileItem icon="edit-3" label="Edit Profile" onPress={() => router.push("/profile/edit" as any)} />
        <ProfileItem icon="instagram" label="Instagram" onPress={() => openInstagramProfile("@Bazaar2Door")} />
        {admin && (
          <ProfileItem icon="shield" label="Admin Dashboard" onPress={() => router.push("/admin" as any)} />
        )}

        <Text style={{ marginTop: 24, marginBottom: 8, color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
          Customer
        </Text>
        <ProfileItem icon="package" label="My Orders" onPress={() => router.push("/(tabs)/orders")} />
        <ProfileItem icon="shopping-cart" label="My Cart" onPress={() => router.push("/(tabs)/cart")} />
        <ProfileItem icon="map-pin" label="Delivery Address" onPress={() => router.push("/(tabs)/orders")} />

        <Text style={{ marginTop: 24, marginBottom: 8, color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
          About
        </Text>
        <ProfileItem
          icon="info"
          label="About Bazaar2door"
          onPress={() => router.push("/about" as any)}
        />
        <ProfileItem
          icon="help-circle"
          label="Help & Support"
          onPress={() => setModal("support")}
        />

        <Pressable
          onPress={handleSignOut}
          style={({ pressed }) => [
            styles.signOut,
            { borderColor: colors.destructive, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text style={{ color: colors.destructive, fontFamily: "Inter_600SemiBold", marginLeft: 8 }}>
            Sign out
          </Text>
        </Pressable>
      </View>
      {modal && (
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModal(null)} />
          <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 18 }}>
              {modal === "about" ? "About Bazaar2Door" : "Help & Support"}
            </Text>
            <Text style={{ marginTop: 10, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 13, lineHeight: 19 }}>
              {modal === "about"
                ? "Bazaar2Door is a Talagang-based delivery app for grocery, hotelling, medicine, and consultation services. It supports both Roman Urdu and English."
                : "For order issues, delivery help, or booking support, send us a direct message on WhatsApp."}
            </Text>
            {modal === "support" && (
              <Pressable
                onPress={() => {
                  setModal(null);
                  openWhatsAppChat("Hi Bazaar2Door, mujhe help chahiye.");
                }}
                style={({ pressed }) => [
                  styles.supportBtn,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Feather name="message-circle" size={16} color="#fff" />
                <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", marginLeft: 8 }}>Open WhatsApp</Text>
              </Pressable>
            )}
            <Pressable onPress={() => setModal(null)} style={{ marginTop: 12, alignSelf: "flex-end" }}>
              <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>Close</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function ProfileItem({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.itemIcon, { backgroundColor: colors.muted }]}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={{ flex: 1, marginLeft: 12, fontFamily: "Inter_500Medium", color: colors.foreground, fontSize: 14 }}>
        {label}
      </Text>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  userCard: {
    alignItems: "center",
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 16,
  },
  avatar: {
    width: 72,
    height: 72,
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  signOut: {
    marginTop: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  supportBtn: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
});
