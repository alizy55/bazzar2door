import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "bazaar2door_about_v1";

export interface AboutSettings {
  imageUrl: string;
  title: string;
  description: string;
  phone: string;
  address: string;
}

const DEFAULT: AboutSettings = {
  imageUrl: "",
  title: "Bazaar2Door",
  description:
    "Bazaar2Door Talagang ka ek local delivery app hai. Hum aapko grocery, desi khana, medicines, doctor aur tutor booking — sab kuch ghar par pahunchate hain. Humara maqsad hai ke Talagang ke har ghar tak asaan aur tez delivery ho sake.",
  phone: "0327 9122759",
  address: "Talagang, District Chakwal, Punjab, Pakistan",
};

let current: AboutSettings = { ...DEFAULT };
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export async function initAboutSettings() {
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

export async function saveAboutSettings(settings: Partial<AboutSettings>) {
  current = { ...current, ...settings };
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  emit();
}

export function getAboutSettings(): AboutSettings {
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

export function useAboutSettings(): AboutSettings {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
