import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "bazaar2door_payment_settings_v1";

export interface PaymentSettings {
  easypaisaNumber: string;
  jazzcashNumber: string;
}

const DEFAULT: PaymentSettings = { easypaisaNumber: "", jazzcashNumber: "" };

let current: PaymentSettings = { ...DEFAULT };
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export async function initPaymentSettings() {
  if (loaded) return;
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      current = { ...DEFAULT, ...parsed };
    }
  } catch {
    /* keep default */
  }
  loaded = true;
  emit();
}

export async function savePaymentSettings(settings: PaymentSettings) {
  current = { ...settings };
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  emit();
}

export function getPaymentSettings(): PaymentSettings {
  return current;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function snapshot() {
  return current;
}

export function usePaymentSettings(): PaymentSettings {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
