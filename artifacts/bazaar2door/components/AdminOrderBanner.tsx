import { Feather } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, Vibration, View } from "react-native";

interface Props {
  count: number;
  onPress: () => void;
  onDismiss: () => void;
}

export function AdminOrderBanner({ count, onPress, onDismiss }: Props) {
  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (count > 0) {
      Vibration.vibrate([0, 300, 100, 300]);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 15,
          stiffness: 200,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hide();
      }, 6000);
      return () => clearTimeout(timer);
    } else {
      hide();
    }
  }, [count]);

  const hide = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -120,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  if (count === 0) return null;

  return (
    <Animated.View
      style={[
        styles.banner,
        { transform: [{ translateY }], opacity },
      ]}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.content, { opacity: pressed ? 0.9 : 1 }]}
      >
        <View style={styles.iconWrap}>
          <Feather name="bell" size={22} color="#fff" />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{count}</Text>
          </View>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.title}>
            {count === 1 ? "Naya Order Aya!" : `${count} Naye Orders!`}
          </Text>
          <Text style={styles.subtitle}>
            Tap karein orders dekhne ke liye
          </Text>
        </View>
        <Pressable
          onPress={onDismiss}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Feather name="x" size={18} color="rgba(255,255,255,0.8)" />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: 12,
    paddingTop: 48,
    paddingBottom: 8,
    backgroundColor: "#10B981",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  iconWrap: {
    position: "relative",
    width: 40,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  title: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  subtitle: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 1,
  },
});
