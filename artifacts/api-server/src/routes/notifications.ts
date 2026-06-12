import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db, notificationsTable } from "@workspace/db";

const router = Router();

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

router.get("/notifications", async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: "userId is required" });
    const rows = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, String(userId)))
      .orderBy(notificationsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get notifications");
    return res.status(500).json({ error: "Failed to get notifications" });
  }
});

const notifTypeSchema = z.enum(["order", "booking", "general"]).default("general");
function normalizeType(t: string): "order" | "booking" | "general" {
  if (t === "order" || t === "booking" || t === "general") return t;
  return "general";
}

// Admin: send notification to a specific user
router.post("/notifications", async (req, res) => {
  const parsed = z.object({
    userId: z.string(),
    title: z.string(),
    message: z.string(),
    type: z.string().default("general"),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db
      .insert(notificationsTable)
      .values({ id: genId("notif"), ...parsed.data, type: normalizeType(parsed.data.type) })
      .returning();
    return res.status(201).json(row);
  } catch (e) {
    req.log.error(e, "Failed to create notification");
    return res.status(500).json({ error: "Failed to create notification" });
  }
});

// Admin: broadcast notification to a list of userIds
router.post("/notifications/broadcast", async (req, res) => {
  const parsed = z.object({
    userIds: z.array(z.string()),
    title: z.string(),
    message: z.string(),
    type: z.string().default("general"),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  const { userIds, title, message, type } = parsed.data;
  const safeType = normalizeType(type);
  try {
    const rows = await Promise.all(
      userIds.map((uid) =>
        db
          .insert(notificationsTable)
          .values({ id: genId("notif"), userId: uid, title, message, type: safeType })
          .returning()
          .then((r) => r[0])
      )
    );
    return res.status(201).json(rows);
  } catch (e) {
    req.log.error(e, "Failed to broadcast notifications");
    return res.status(500).json({ error: "Failed to broadcast" });
  }
});

router.patch("/notifications/:id/read", async (req, res) => {
  try {
    const [row] = await db
      .update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.id, req.params.id))
      .returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to mark notification read");
    return res.status(500).json({ error: "Failed to mark notification read" });
  }
});

router.patch("/notifications/read-all", async (req, res) => {
  try {
    const { userId } = req.body as { userId?: string };
    if (!userId) return res.status(400).json({ error: "userId is required" });
    await db
      .update(notificationsTable)
      .set({ read: true })
      .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.read, false)));
    return res.json({ success: true });
  } catch (e) {
    req.log.error(e, "Failed to mark all notifications read");
    return res.status(500).json({ error: "Failed to mark all notifications read" });
  }
});

export default router;
