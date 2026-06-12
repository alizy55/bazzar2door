import { useUser } from "@/context/AppAuthContext";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();

  const userId = user?.id ?? "";
  const myNotifs = notifications.filter((n) => n.userId === userId);
  const unread = myNotifs.filter((n) => !n.read).length;

  const iconFor = (type: string) => {
    if (type === "order") return "package";
    if (type === "booking") return "calendar";
    return "bell";
  };

  const colorFor = (type: string) => {
    if (type === "order") return colors.accent;
    if (type === "booking") return colors.primary;
    return colors.mutedForeground;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Notifications</Text>
          {unread > 0 && (
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 }}>
              {unread} unread
            </Text>
          )}
        </View>
        {unread > 0 && (
          <Pressable onPress={() => markAllNotificationsRead(userId)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>Mark all read</Text>
          </Pressable>
        )}
      </View>

      {myNotifs.length === 0 ? (
        <EmptyState icon="bell" title="No notifications yet" message="Order updates and booking confirmations will appear here" />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}>
          {myNotifs.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => markNotificationRead(n.id)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: n.read ? colors.card : colors.primary + "12",
                  borderColor: n.read ? colors.border : colors.primary + "40",
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colorFor(n.type) + "20" }]}> 
                <Feather name={iconFor(n.type) as any} size={20} color={colorFor(n.type)} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text style={{ flex: 1, fontFamily: "Inter_700Bold", color: colors.foreground, fontSize: 14 }}>
                    {n.title}
                  </Text>
                  {!n.read && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />}
                </View>
                <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 13, marginTop: 3, lineHeight: 18 }}>
                  {n.message}
                </Text>
                <Text style={{ fontFamily: "Inter_400Regular", color: colors.mutedForeground, fontSize: 11, marginTop: 6 }}>
                  {timeAgo(n.createdAt)}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  card: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
    alignItems: "flex-start",
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
