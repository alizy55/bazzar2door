import { useUser } from "@/context/AppAuthContext";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { useAdminEmail, useIsAdmin } from "@/lib/admin";

export default function EditProfileScreen() {
  const colors = useColors();
  const { user, phoneUser } = useUser();

  const phone = user?.emailAddresses?.[0]?.emailAddress ?? "";
  const isAdmin = useIsAdmin(phone);
  const adminPhone = useAdminEmail();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Account</Text>
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginBottom: 16 }}>
          Your profile is linked to your phone number.
        </Text>

        <View style={[styles.row, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="user" size={16} color={colors.mutedForeground} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 11 }}>Name</Text>
            <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
              {user?.firstName ?? "—"}
            </Text>
          </View>
        </View>

        <View style={{ height: 10 }} />

        <View style={[styles.row, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="phone" size={16} color={colors.mutedForeground} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 11 }}>
              Phone (sign-in)
            </Text>
            <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
              {phone || "—"}
            </Text>
          </View>
        </View>

        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 8 }}>
          To change your name or phone, sign out and create a new account with the updated details.
        </Text>
      </View>

      {isAdmin && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 16 }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Feather name="shield" size={18} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginLeft: 8 }]}>Admin Access</Text>
          </View>
          <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 6 }}>
            Admin rights are tied to the WhatsApp number in{" "}
            <Text style={{ fontFamily: "Inter_600SemiBold", color: colors.foreground }}>Admin → Settings</Text>.
            {"\n"}Current admin phone:{" "}
            <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary }}>{adminPhone}</Text>
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, borderRadius: 16, borderWidth: 1 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
});
