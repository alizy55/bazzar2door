import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandLogo } from "@/components/Brand";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useUser } from "@/context/AppAuthContext";
import { useColors } from "@/hooks/useColors";
import { api } from "@/lib/apiClient";

type Tab = "login" | "signup";

function Field({
  label,
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  colors,
}: {
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: "phone-pad" | "default";
  autoCapitalize?: "none" | "words" | "sentences";
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  const [show, setShow] = useState(false);
  const isPassword = secureTextEntry !== undefined;
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.foreground, marginBottom: 6 }}>
        {label}
      </Text>
      <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted }]}>
        <Feather name={icon} size={17} color={colors.mutedForeground} style={{ marginRight: 10 }} />
        <TextInput
          style={[styles.input, { color: colors.foreground }]}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword && !show}
          keyboardType={keyboardType ?? "default"}
          autoCapitalize={autoCapitalize ?? "sentences"}
          autoCorrect={false}
        />
        {isPassword && (
          <Pressable onPress={() => setShow((s) => !s)} hitSlop={10}>
            <Feather name={show ? "eye-off" : "eye"} size={17} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default function SignInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useUser();

  const [tab, setTab] = useState<Tab>("login");

  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupName, setSignupName] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    if (!loginPhone.trim()) { setError("Enter your phone number"); return; }
    if (!loginPassword) { setError("Enter your password"); return; }
    setLoading(true);
    try {
      const data = await api.auth.login(loginPhone.trim(), loginPassword) as any;
      if (data.success && data.user) {
        await signIn(data.user);
        router.replace("/(tabs)");
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (e: any) {
      setError(e?.message ?? "Login failed. Check your phone number and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    setError(null);
    if (!signupName.trim()) { setError("Enter your full name"); return; }
    if (!signupPhone.trim()) { setError("Enter your phone number"); return; }
    if (signupPhone.trim().length < 10) { setError("Enter a valid phone number"); return; }
    if (signupPassword.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (signupPassword !== signupConfirm) { setError("Passwords do not match"); return; }
    setLoading(true);
    try {
      const data = await api.auth.signup(signupName.trim(), signupPhone.trim(), signupPassword) as any;
      if (data.success && data.user) {
        await signIn(data.user);
        router.replace("/(tabs)");
      } else {
        setError("Signup failed. Please try again.");
      }
    } catch (e: any) {
      setError(e?.message ?? "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={["#fff8e6", "#d8f0d3", "#bde5b3"]}
        style={[styles.hero, { paddingTop: insets.top + 20 }]}
      >
        <BrandLogo size="lg" />
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.tabRow, { backgroundColor: colors.muted }]}>
            {(["login", "signup"] as Tab[]).map((t) => (
              <Pressable
                key={t}
                onPress={() => { setTab(t); setError(null); }}
                style={[
                  styles.tabBtn,
                  tab === t && {
                    backgroundColor: colors.background,
                    shadowColor: "#000",
                    shadowOpacity: 0.07,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 2 },
                    elevation: 2,
                  },
                ]}
              >
                <Feather
                  name={t === "login" ? "log-in" : "user-plus"}
                  size={14}
                  color={tab === t ? colors.accent : colors.mutedForeground}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 13,
                    color: tab === t ? colors.foreground : colors.mutedForeground,
                  }}
                >
                  {t === "login" ? "Log In" : "Sign Up"}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ height: 22 }} />

          {tab === "login" ? (
            <>
              <Text style={[styles.title, { color: colors.foreground }]}>Welcome back</Text>
              <Text style={[styles.sub, { color: colors.mutedForeground }]}>
                Log in with your phone number and password
              </Text>
              <View style={{ height: 20 }} />

              <Field label="Phone Number" icon="phone" placeholder="03XX-XXXXXXX" value={loginPhone} onChangeText={setLoginPhone} keyboardType="phone-pad" autoCapitalize="none" colors={colors} />
              <Field label="Password" icon="lock" placeholder="Your password" value={loginPassword} onChangeText={setLoginPassword} secureTextEntry colors={colors} />

              {error && <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>}

              <View style={{ height: 8 }} />
              <PrimaryButton title="Log In" icon="log-in" variant="accent" size="lg" loading={loading} onPress={handleLogin} disabled={!loginPhone || !loginPassword} />

              <View style={[styles.adminNote, { backgroundColor: colors.muted }]}>
                <Feather name="shield" size={13} color={colors.accent} />
                <Text style={{ flex: 1, marginLeft: 8, color: colors.mutedForeground, fontSize: 11, fontFamily: "Inter_400Regular" }}>
                  Admin: log in with the registered admin phone number to access the admin dashboard
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.title, { color: colors.foreground }]}>Create account</Text>
              <Text style={[styles.sub, { color: colors.mutedForeground }]}>
                Fill in your details to get started
              </Text>
              <View style={{ height: 20 }} />

              <Field label="Full Name" icon="user" placeholder="Your full name" value={signupName} onChangeText={setSignupName} autoCapitalize="words" colors={colors} />
              <Field label="Phone Number" icon="phone" placeholder="03XX-XXXXXXX" value={signupPhone} onChangeText={setSignupPhone} keyboardType="phone-pad" autoCapitalize="none" colors={colors} />
              <Field label="Password" icon="lock" placeholder="Create a password (min 6 chars)" value={signupPassword} onChangeText={setSignupPassword} secureTextEntry colors={colors} />
              <Field label="Confirm Password" icon="lock" placeholder="Re-enter your password" value={signupConfirm} onChangeText={setSignupConfirm} secureTextEntry colors={colors} />

              {error && <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>}

              <View style={{ height: 8 }} />
              <PrimaryButton title="Create Account" icon="user-plus" variant="accent" size="lg" loading={loading} onPress={handleSignup} disabled={!signupName || !signupPhone || !signupPassword || !signupConfirm} />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingBottom: 28, alignItems: "center" },
  scroll: { paddingHorizontal: 20, paddingTop: 18 },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  tabRow: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 13,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 10,
  },
  title: { fontSize: 21, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 13,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    padding: 0,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 10, textAlign: "center" },
  adminNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 10,
    borderRadius: 10,
    marginTop: 14,
  },
});
