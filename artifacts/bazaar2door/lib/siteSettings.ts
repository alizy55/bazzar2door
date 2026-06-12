import { useSyncExternalStore } from "react";
import { api } from "./apiClient";
import { WHATSAPP_NUMBER } from "@/constants/colors";

export interface SiteSettings {
  whatsappNumber: string;
  adminEmail: string;
  easypaisaNumber: string;
  jazzcashNumber: string;
  appTitle: string;
  aboutDescription: string;
  aboutAddress: string;
  aboutImageUrl: string;
}

const DEFAULT: SiteSettings = {
  whatsappNumber: WHATSAPP_NUMBER,
  adminEmail: "bazar22door@gmail.com",
  easypaisaNumber: "",
  jazzcashNumber: "",
  appTitle: "Bazaar2Door",
  aboutDescription:
    "Bazaar2Door Talagang ka ek local delivery app hai. Hum aapko grocery, desi khana, medicines, doctor aur tutor booking — sab kuch ghar par pahunchate hain.",
  aboutAddress: "Talagang, District Chakwal, Punjab, Pakistan",
  aboutImageUrl: "",
};

let current: SiteSettings = { ...DEFAULT };
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export async function initSiteSettings() {
  if (loaded) return;
  try {
    const data = await api.settings.get();
    current = { ...DEFAULT, ...data };
  } catch {
    /* keep defaults */
  }
  loaded = true;
  emit();
}

export async function saveSiteSettings(partial: Partial<SiteSettings>) {
  try {
    const data = await api.settings.save({ ...current, ...partial });
    current = { ...DEFAULT, ...data };
  } catch {
    current = { ...current, ...partial };
  }
  emit();
}

export function getSiteSettings(): SiteSettings {
  return current;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function snapshot() { return current; }

export function useSiteSettings(): SiteSettings {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
