import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, riderBookingsTable, notificationsTable, insertRiderBookingSchema } from "@workspace/db";

const router = Router();

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

router.get("/rider-bookings", async (req, res) => {
  try {
    const { userId } = req.query;
    const rows = userId
      ? await db.select().from(riderBookingsTable).where(eq(riderBookingsTable.userId, String(userId))).orderBy(riderBookingsTable.createdAt)
      : await db.select().from(riderBookingsTable).orderBy(riderBookingsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get rider bookings");
    return res.status(500).json({ error: "Failed to get rider bookings" });
  }
});

router.post("/rider-bookings", async (req, res) => {
  const parsed = insertRiderBookingSchema.omit({ id: true }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const id = genId("rb");
    const [rb] = await db.insert(riderBookingsTable).values({ ...parsed.data, id }).returning();
    await db.insert(notificationsTable).values({
      id: genId("notif"),
      userId: rb.userId,
      title: "Rider Booked!",
      message: `Your rider request #${id.slice(-6).toUpperCase()} has been placed. We will assign a rider shortly.`,
      type: "booking",
    });
    return res.status(201).json(rb);
  } catch (e) {
    req.log.error(e, "Failed to create rider booking");
    return res.status(500).json({ error: "Failed to create rider booking" });
  }
});

router.patch("/rider-bookings/:id/status", async (req, res) => {
  const parsed = z.object({
    status: z.enum(["Pending", "Accepted", "On the Way", "Delivered", "Cancelled"]),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [rb] = await db.update(riderBookingsTable)
      .set({ status: parsed.data.status })
      .where(eq(riderBookingsTable.id, req.params.id))
      .returning();
    if (!rb) return res.status(404).json({ error: "Not found" });
    const msgs: Record<string, string> = {
      Accepted: `Your rider request #${rb.id.slice(-6).toUpperCase()} has been accepted!`,
      "On the Way": `Rider is on the way for your request #${rb.id.slice(-6).toUpperCase()}!`,
      Delivered: `Rider request #${rb.id.slice(-6).toUpperCase()} completed successfully.`,
      Cancelled: `Rider request #${rb.id.slice(-6).toUpperCase()} has been cancelled.`,
    };
    if (msgs[parsed.data.status]) {
      await db.insert(notificationsTable).values({
        id: genId("notif"),
        userId: rb.userId,
        title: `Rider ${parsed.data.status}`,
        message: msgs[parsed.data.status],
        type: "booking",
      });
    }
    return res.json(rb);
  } catch (e) {
    req.log.error(e, "Failed to update rider booking status");
    return res.status(500).json({ error: "Failed to update rider booking status" });
  }
});

router.delete("/rider-bookings/:id", async (req, res) => {
  try {
    await db.update(riderBookingsTable)
      .set({ status: "Cancelled" })
      .where(eq(riderBookingsTable.id, req.params.id));
    return res.json({ ok: true });
  } catch (e) {
    req.log.error(e, "Failed to cancel rider booking");
    return res.status(500).json({ error: "Failed to cancel rider booking" });
  }
});

export default router;
