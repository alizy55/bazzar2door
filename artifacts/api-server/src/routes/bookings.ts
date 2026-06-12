import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, bookingsTable, notificationsTable, insertBookingSchema } from "@workspace/db";

const router = Router();

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

router.get("/bookings", async (req, res) => {
  try {
    const { userId } = req.query;
    const rows = userId
      ? await db.select().from(bookingsTable).where(eq(bookingsTable.userId, String(userId))).orderBy(bookingsTable.createdAt)
      : await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get bookings");
    return res.status(500).json({ error: "Failed to get bookings" });
  }
});

router.post("/bookings", async (req, res) => {
  const parsed = insertBookingSchema.omit({ id: true }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const id = genId("bk");
    const [booking] = await db.insert(bookingsTable).values({ ...parsed.data, id }).returning();
    await db.insert(notificationsTable).values({
      id: genId("notif"),
      userId: booking.userId,
      title: "Booking submitted!",
      message: `Your ${booking.type} booking with ${booking.resourceName} on ${booking.date} is pending confirmation.`,
      type: "booking",
    });
    return res.status(201).json(booking);
  } catch (e) {
    req.log.error(e, "Failed to create booking");
    return res.status(500).json({ error: "Failed to create booking" });
  }
});

router.patch("/bookings/:id/status", async (req, res) => {
  const parsed = z.object({ status: z.enum(["Pending", "Confirmed", "Completed", "Cancelled"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [booking] = await db.update(bookingsTable).set({ status: parsed.data.status }).where(eq(bookingsTable.id, req.params.id)).returning();
    if (!booking) return res.status(404).json({ error: "Not found" });
    const msgs: Record<string, string> = {
      Pending: `Your booking with ${booking.resourceName} is pending.`,
      Confirmed: `Your booking with ${booking.resourceName} on ${booking.date} is confirmed.`,
      Completed: `Your session with ${booking.resourceName} is marked complete.`,
      Cancelled: `Your booking with ${booking.resourceName} has been cancelled.`,
    };
    await db.insert(notificationsTable).values({
      id: genId("notif"),
      userId: booking.userId,
      title: `Booking ${parsed.data.status}`,
      message: msgs[parsed.data.status] ?? "",
      type: "booking",
    });
    return res.json(booking);
  } catch (e) {
    req.log.error(e, "Failed to update booking status");
    return res.status(500).json({ error: "Failed to update booking status" });
  }
});

export default router;
