import { Router } from "express";
import fs from "fs";
import path from "path";

const router = Router();

const SETTINGS_FILE = path.join(process.cwd(), "data", "settings.json");

const DEFAULT_SETTINGS = {
  whatsappNumber: "923279122759",
  adminEmail: "bazar22door@gmail.com",
  easypaisaNumber: "",
  jazzcashNumber: "",
  appTitle: "Bazaar2Door",
  aboutDescription:
    "Bazaar2Door Talagang ka ek local delivery app hai. Hum aapko grocery, desi khana, medicines, doctor aur tutor booking — sab kuch ghar par pahunchate hain.",
  aboutAddress: "Talagang, District Chakwal, Punjab, Pakistan",
  aboutImageUrl: "",
};

function readSettings(): typeof DEFAULT_SETTINGS {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, "utf8");
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    /* use defaults */
  }
  return { ...DEFAULT_SETTINGS };
}

function writeSettings(data: object) {
  try {
    const dir = path.dirname(SETTINGS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to write settings", e);
  }
}

router.get("/settings", (_req, res) => {
  return res.json(readSettings());
});

router.post("/settings", (req, res) => {
  const current = readSettings();
  const updated = { ...current, ...req.body };
  writeSettings(updated);
  return res.json(updated);
});

export default router;
