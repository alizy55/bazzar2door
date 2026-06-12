import { Router } from "express";
import fs from "fs";
import path from "path";
import { z } from "zod";

const router = Router();

const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

router.post("/upload", (req, res) => {
  const parsed = z.object({
    data: z.string(),
    mimeType: z.string().default("image/jpeg"),
    filename: z.string().optional(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  try {
    ensureUploadsDir();
    const { data, mimeType } = parsed.data;
    const base64Data = data.replace(/^data:[^;]+;base64,/, "");
    const ext = mimeType.split("/")[1]?.split("+")[0] ?? "jpg";
    const filename = `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filepath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filepath, Buffer.from(base64Data, "base64"));
    return res.status(201).json({ url: `/api/uploads/${filename}` });
  } catch (e) {
    console.error("Upload failed", e);
    return res.status(500).json({ error: "Upload failed" });
  }
});

router.get("/uploads/:filename", (req, res) => {
  const filename = req.params.filename.replace(/[^a-zA-Z0-9._-]/g, "");
  const filepath = path.join(UPLOADS_DIR, filename);
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: "Not found" });
  res.sendFile(filepath);
});

export default router;
