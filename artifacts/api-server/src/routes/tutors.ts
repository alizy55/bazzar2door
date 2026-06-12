import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, tutorsTable, insertTutorSchema } from "@workspace/db";

const router = Router();

router.get("/tutors", async (req, res) => {
  try {
    const rows = await db.select().from(tutorsTable).orderBy(tutorsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get tutors");
    return res.status(500).json({ error: "Failed to get tutors" });
  }
});

router.get("/tutors/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(tutorsTable).where(eq(tutorsTable.id, req.params.id));
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to get tutor");
    return res.status(500).json({ error: "Failed to get tutor" });
  }
});

router.post("/tutors", async (req, res) => {
  const parsed = insertTutorSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.insert(tutorsTable).values(parsed.data).returning();
    return res.status(201).json(row);
  } catch (e) {
    req.log.error(e, "Failed to create tutor");
    return res.status(500).json({ error: "Failed to create tutor" });
  }
});

router.put("/tutors/:id", async (req, res) => {
  const parsed = insertTutorSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.update(tutorsTable).set(parsed.data).where(eq(tutorsTable.id, req.params.id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to update tutor");
    return res.status(500).json({ error: "Failed to update tutor" });
  }
});

router.delete("/tutors/:id", async (req, res) => {
  try {
    await db.delete(tutorsTable).where(eq(tutorsTable.id, req.params.id));
    return res.json({ success: true });
  } catch (e) {
    req.log.error(e, "Failed to delete tutor");
    return res.status(500).json({ error: "Failed to delete tutor" });
  }
});

export default router;
