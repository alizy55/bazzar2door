import { getSiteSettings, initSiteSettings, saveSiteSettings, useSiteSettings } from "./siteSettings";

export function useIsAdmin(phoneOrEmail: string | null | undefined): boolean {
  const settings = useSiteSettings();
  if (!phoneOrEmail) return false;
  const normalized = phoneOrEmail.trim().replace(/\s|-/g, "");
  const adminPhone = (settings.whatsappNumber ?? "").trim().replace(/\s|-/g, "");
  if (!adminPhone) return false;
  return (
    normalized === adminPhone ||
    normalized === adminPhone.replace(/^92/, "0") ||
    "0" + normalized === adminPhone.replace(/^92/, "0")
  );
}

export function getAdminEmail(): string {
  return getSiteSettings().whatsappNumber ?? "";
}

export async function setAdminEmail(phoneOrEmail: string): Promise<void> {
  const current = getSiteSettings();
  await saveSiteSettings({ ...current, whatsappNumber: phoneOrEmail.trim() });
}

export async function resetAdminEmail(): Promise<void> {
  const current = getSiteSettings();
  await saveSiteSettings({ ...current, whatsappNumber: "923279122759" });
}

export function useAdminEmail(): string {
  const settings = useSiteSettings();
  return settings.whatsappNumber ?? "";
}

export async function initAdminEmail(): Promise<void> {
  await initSiteSettings();
}
