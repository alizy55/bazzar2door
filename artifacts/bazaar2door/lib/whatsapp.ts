import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import * as Sharing from "expo-sharing";
import { Alert, Platform } from "react-native";

import { WHATSAPP_NUMBER } from "@/constants/colors";
import { getSiteSettings } from "./siteSettings";

const sanitize = (n: string) => n.replace(/[^0-9]/g, "");

function getAdminNumber(): string {
  const num = getSiteSettings().whatsappNumber;
  return num && num.trim() ? sanitize(num) : sanitize(WHATSAPP_NUMBER);
}

export function openWhatsAppChat(message?: string, number?: string) {
  const num = number ? sanitize(number) : getAdminNumber();
  if (!num) {
    Alert.alert("WhatsApp number missing", "Admin has not set a WhatsApp number yet.");
    return;
  }
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  const url = `https://wa.me/${num}${text}`;

  if (Platform.OS === "web") {
    try {
      if (typeof window !== "undefined") {
        if (window.top && window.top !== window) {
          window.top.location.href = url;
          return;
        }
        window.location.href = url;
        return;
      }
    } catch {
      /* cross-origin parent — fall through */
    }
    try {
      if (typeof document !== "undefined") {
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
    } catch {
      /* fall through */
    }
    Alert.alert(
      "Open WhatsApp",
      `Tap OK to open WhatsApp and chat with admin.\n\nNumber: ${num.startsWith("92") ? "0" + num.slice(2) : num}`,
      [{ text: "OK" }]
    );
    return;
  }

  Linking.openURL(url).catch(() => {
    Alert.alert("Cannot open WhatsApp", "Make sure WhatsApp is installed on your phone.");
  });
}

async function takePhotoMobile(): Promise<string | null> {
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
}

async function pickFromGalleryMobile(): Promise<string | null> {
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

async function pickPhotoWeb(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0] ?? null;
      resolve(file);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

async function shareImageToWhatsApp(uri: string) {
  const num = getAdminNumber();
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    Alert.alert(
      "Sharing not available",
      "Your device doesn't support direct sharing. Opening WhatsApp chat instead.",
      [{ text: "OK", onPress: () => openWhatsAppChat("Hi Bazaar2Door, I am sending you a prescription photo.") }]
    );
    return;
  }
  try {
    await Sharing.shareAsync(uri, {
      mimeType: "image/jpeg",
      dialogTitle: `Send to Bazaar2Door Admin (${num.startsWith("92") ? "0" + num.slice(2) : num})`,
      UTI: "public.jpeg",
    });
  } catch {
    Alert.alert("Could not share", "Please try again.");
  }
}

export async function captureAndSendToWhatsApp(number?: string) {
  const num = number ? sanitize(number) : getAdminNumber();
  if (!num) {
    Alert.alert("WhatsApp number missing", "Admin has not set a WhatsApp number yet.");
    return;
  }

  if (Platform.OS === "web") {
    const file = await pickPhotoWeb();
    if (!file) return;

    const nav: any = typeof navigator !== "undefined" ? navigator : null;
    if (nav?.canShare?.({ files: [file] }) && nav.share) {
      try {
        await nav.share({ files: [file], title: "Prescription for Bazaar2Door" });
        return;
      } catch {
        /* fall through */
      }
    }

    const displayNum = num.startsWith("92") ? "0" + num.slice(2) : num;
    Alert.alert(
      "Send via WhatsApp",
      `Open WhatsApp and send this image to admin:\n\n📞 ${displayNum}\n\nTap "Open WhatsApp" then attach the image.`,
      [
        { text: "Open WhatsApp", onPress: () => openWhatsAppChat("Hi, I am sending you a prescription photo.") },
        { text: "Cancel", style: "cancel" },
      ]
    );
    return;
  }

  // Mobile — directly show camera/gallery picker, no pre-confirmation dialog
  Alert.alert(
    "Send Prescription Photo",
    "Choose how to send your prescription to admin:",
    [
      {
        text: "📷 Take Photo",
        onPress: async () => {
          const uri = await takePhotoMobile();
          if (uri) await shareImageToWhatsApp(uri);
        },
      },
      {
        text: "🖼️ Upload from Gallery",
        onPress: async () => {
          const uri = await pickFromGalleryMobile();
          if (uri) await shareImageToWhatsApp(uri);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]
  );
}

export async function pickPhotoForSharing() {
  if (Platform.OS === "web") {
    return null;
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert("Gallery permission needed", "Please allow photo access to choose an image.");
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.7,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  return result.assets[0].uri;
}

export async function pickAndSharePhoto() {
  const picked = await pickPhotoForSharing();
  if (!picked) return;
  if (typeof picked !== "string") {
    Alert.alert("Could not share", "Please try again on mobile.");
    return;
  }
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    Alert.alert("Sharing not available", "Your device does not support sharing.");
    return;
  }
  try {
    await Sharing.shareAsync(picked, {
      mimeType: "image/jpeg",
      dialogTitle: "Share photo",
      UTI: "public.jpeg",
    });
  } catch {
    Alert.alert("Could not share", "Please try again.");
  }
}
