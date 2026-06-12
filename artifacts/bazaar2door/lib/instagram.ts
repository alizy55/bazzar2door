import * as Linking from "expo-linking";
import { Alert } from "react-native";

const sanitize = (id: string) => id.trim().replace(/^@/, "");

export function openInstagramProfile(username: string) {
  const handle = sanitize(username);
  if (!handle) {
    Alert.alert("Instagram ID missing", "Please set an Instagram username.");
    return;
  }

  const appUrl = `instagram://user?username=${encodeURIComponent(handle)}`;
  const webUrl = `https://www.instagram.com/${encodeURIComponent(handle)}/`;

  if (typeof window !== "undefined") {
    window.open(webUrl, "_blank", "noopener,noreferrer");
    return;
  }

  Linking.openURL(appUrl).catch(() => {
    Linking.openURL(webUrl).catch(() => {
      Alert.alert("Cannot open Instagram", "Please open the profile manually.");
    });
  });
}
