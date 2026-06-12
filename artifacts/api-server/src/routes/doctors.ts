import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, doctorsTable, insertDoctorSchema } from "@workspace/db";

const router = Router();

router.get("/doctors", async (req, res) => {
  try {
    const rows = await db.select().from(doctorsTable).orderBy(doctorsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get doctors");
    return res.status(500).json({ error: "Failed to get doctors" });
  }
});

router.get("/doctors/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, req.params.id));
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to get doctor");
    return res.status(500).json({ error: "Failed to get doctor" });
  }
});

router.post("/doctors", async (req, res) => {
  const parsed = insertDoctorSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.insert(doctorsTable).values(parsed.data).returning();
    return res.status(201).json(row);
  } catch (e) {
    req.log.error(e, "Failed to create doctor");
    return res.status(500).json({ error: "Failed to create doctor" });
  }
});

router.put("/doctors/:id", async (req, res) => {
  const parsed = insertDoctorSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.update(doctorsTable).set(parsed.data).where(eq(doctorsTable.id, req.params.id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to update doctor");
    return res.status(500).json({ error: "Failed to update doctor" });
  }
});

router.delete("/doctors/:id", async (req, res) => {
  try {
    await db.delete(doctorsTable).where(eq(doctorsTable.id, req.params.id));
    return res.json({ success: true });
  } catch (e) {
    req.log.error(e, "Failed to delete doctor");
    return res.status(500).json({ error: "Failed to delete doctor" });
  }
});

export default router;
