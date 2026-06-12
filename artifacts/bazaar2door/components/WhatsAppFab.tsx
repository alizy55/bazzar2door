import { Feather, FontAwesome } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { openInstagramProfile } from "@/lib/instagram";
import { openWhatsAppChat } from "@/lib/whatsapp";

import { PhotoSendModal } from "./PhotoSendModal";

type Props = {
  bottom?: number;
  message?: string;
};

async function pickImageMobile(source: "camera" | "gallery"): Promise<string | null> {
  if (source === "camera") {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Camera permission needed", "Please allow camera access to take a photo.");
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: false,
    });
    if (result.canceled || !result.assets?.[0]) return null;
    return result.assets[0].uri;
  } else {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Gallery permission needed", "Please allow photo library access.");
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: false,
    });
    if (result.canceled || !result.assets?.[0]) return null;
    return result.assets[0].uri;
  }
}

async function pickImageWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) ?? null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export function WhatsAppFab({ bottom = 24, message }: Props) {
  const colors = useColors();
  const [pickedUri, setPickedUri] = useState<string | null>(null);

  function handleCameraPress() {
    if (Platform.OS === "web") {
      pickImageWeb().then((uri) => {
        if (uri) setPickedUri(uri);
      });
      return;
    }

    Alert.alert(
      "Send Photo to Admin",
      "Choose a shopping list, medicine prescription, or any photo to send to admin",
      [
        {
          text: "📷 Take Photo",
          onPress: async () => {
            const uri = await pickImageMobile("camera");
            if (uri) setPickedUri(uri);
          },
        },
        {
          text: "🖼️ Choose from Gallery",
          onPress: async () => {
            const uri = await pickImageMobile("gallery");
            if (uri) setPickedUri(uri);
          },
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  }

  return (
    <>
      <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
        <Pressable
          accessibilityLabel="Open Instagram profile"
          onPress={() => openInstagramProfile("@Bazaar2Door")}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: "#E1306C", opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <FontAwesome name="instagram" size={26} color="#fff" />
        </Pressable>

        <Pressable
          accessibilityLabel="Send a photo or prescription to admin via WhatsApp"
          onPress={handleCameraPress}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="camera" size={24} color="#fff" />
        </Pressable>

        <Pressable
          accessibilityLabel="Chat with Bazaar2Door on WhatsApp"
          onPress={() =>
            openWhatsAppChat(message ?? "Hi Bazaar2Door, I'd like to ask about an order.")
          }
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: "#25D366", opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <FontAwesome name="whatsapp" size={26} color="#fff" />
        </Pressable>
      </View>

      <PhotoSendModal
        imageUri={pickedUri}
        onClose={() => setPickedUri(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    right: 18,
    alignItems: "flex-end",
    gap: 12,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
});
