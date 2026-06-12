import { FontAwesome, Feather } from "@expo/vector-icons";
import { useUser } from "@/context/AppAuthContext";
import * as Sharing from "expo-sharing";
import React from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { openWhatsAppChat } from "@/lib/whatsapp";

type Props = {
  imageUri: string | null;
  onClose: () => void;
  prefillMessage?: string;
};

export function PhotoSendModal({ imageUri, onClose, prefillMessage }: Props) {
  const colors = useColors();
  const { user } = useUser();
  const visible = !!imageUri;

  const userName =
    user?.firstName ||
    user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    "Customer";

  const defaultMsg = prefillMessage || `Hi Bazaar2Door! 👋 *${userName}* is sending you an image.\n\nPlease check and confirm.`;

  async function sendToWhatsApp() {
    if (!imageUri) return;

    if (Platform.OS === "web") {
      // On web: try Web Share API first (mobile browsers)
      const nav: any = typeof navigator !== "undefined" ? navigator : null;
      if (nav?.canShare && imageUri.startsWith("data:")) {
        try {
          const res = await fetch(imageUri);
          const blob = await res.blob();
          const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
          if (nav.canShare({ files: [file] })) {
            await nav.share({ files: [file], title: "Photo for Bazaar2Door" });
            onClose();
            return;
          }
        } catch {
          /* fall through */
        }
      }

      Alert.alert(
        "Send via WhatsApp",
        `Open WhatsApp and send this image to the Bazaar2Door admin.\n\nTap "Open WhatsApp" to continue.`,
        [
          {
            text: "Open WhatsApp",
            onPress: () => {
              openWhatsAppChat(defaultMsg);
              onClose();
            },
          },
          { text: "Cancel", style: "cancel" },
        ]
      );
      return;
    }

    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      Alert.alert(
        "Sharing not available",
        "Your device does not support sharing. Opening WhatsApp chat instead.",
        [
          {
            text: "Open WhatsApp",
            onPress: () => {
              openWhatsAppChat(defaultMsg);
              onClose();
            },
          },
          { text: "Cancel", style: "cancel" },
        ]
      );
      return;
    }
    try {
      await Sharing.shareAsync(imageUri, {
        mimeType: "image/jpeg",
        dialogTitle: "Send to Bazaar2Door on WhatsApp",
        UTI: "public.jpeg",
      });
      onClose();
    } catch {
      Alert.alert("Could not share", "Please try again.");
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Send to Admin
            </Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Your photo is ready to send via WhatsApp
          </Text>

          {imageUri && (
            <View style={styles.imageWrapper}>
              <Image
                source={{ uri: imageUri }}
                style={styles.preview}
                resizeMode="cover"
              />
              <View style={[styles.imageOverlay, { backgroundColor: colors.foreground + "10" }]}>
                <Feather name="check-circle" size={28} color="#25D366" />
                <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 13, marginTop: 6 }}>
                  Ready to send
                </Text>
              </View>
            </View>
          )}

          {/* Message preview */}
          <View style={[styles.msgPreview, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="message-circle" size={14} color={colors.mutedForeground} />
            <Text
              style={{ flex: 1, marginLeft: 8, fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 12 }}
              numberOfLines={2}
            >
              {defaultMsg}
            </Text>
          </View>

          <Pressable
            onPress={sendToWhatsApp}
            style={({ pressed }) => [
              styles.whatsappBtn,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <FontAwesome name="whatsapp" size={24} color="#fff" />
            <Text style={styles.whatsappBtnText}>Send via WhatsApp</Text>
          </Pressable>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.cancelBtn,
              { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ccc",
    alignSelf: "center",
    marginBottom: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginBottom: 18,
  },
  imageWrapper: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 14,
    backgroundColor: "#f0f0f0",
    height: 220,
  },
  preview: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingVertical: 10,
  },
  msgPreview: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  whatsappBtn: {
    backgroundColor: "#25D366",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: "#25D366",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  whatsappBtnText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  cancelBtn: {
    borderWidth: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  cancelText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
});
