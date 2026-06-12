import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, roomsTable, insertRoomSchema } from "@workspace/db";

const router = Router();

router.get("/rooms", async (req, res) => {
  try {
    const rows = await db.select().from(roomsTable).orderBy(roomsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get rooms");
    return res.status(500).json({ error: "Failed to get rooms" });
  }
});

router.post("/rooms", async (req, res) => {
  const parsed = insertRoomSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.insert(roomsTable).values(parsed.data).returning();
    return res.status(201).json(row);
  } catch (e) {
    req.log.error(e, "Failed to create room");
    return res.status(500).json({ error: "Failed to create room" });
  }
});

router.put("/rooms/:id", async (req, res) => {
  const parsed = insertRoomSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.update(roomsTable).set(parsed.data).where(eq(roomsTable.id, req.params.id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to update room");
    return res.status(500).json({ error: "Failed to update room" });
  }
});

router.delete("/rooms/:id", async (req, res) => {
  try {
    await db.delete(roomsTable).where(eq(roomsTable.id, req.params.id));
    return res.json({ success: true });
  } catch (e) {
    req.log.error(e, "Failed to delete room");
    return res.status(500).json({ error: "Failed to delete room" });
  }
});

export default router;
