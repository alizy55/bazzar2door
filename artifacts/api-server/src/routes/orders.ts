import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, ordersTable, notificationsTable, insertOrderSchema } from "@workspace/db";

const router = Router();

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

router.get("/orders", async (req, res) => {
  try {
    const { userId } = req.query;
    const rows = userId
      ? await db.select().from(ordersTable).where(eq(ordersTable.userId, String(userId))).orderBy(ordersTable.createdAt)
      : await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get orders");
    return res.status(500).json({ error: "Failed to get orders" });
  }
});

router.post("/orders", async (req, res) => {
  const parsed = insertOrderSchema.omit({ id: true }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const id = genId("ord");
    const [order] = await db.insert(ordersTable).values({ ...parsed.data, id }).returning();
    await db.insert(notificationsTable).values({
      id: genId("notif"),
      userId: order.userId,
      title: "Order placed!",
      message: `Your order #${id.slice(-6).toUpperCase()} has been placed. Rs ${order.totalPrice} — Cash on Delivery.`,
      type: "order",
    });
    return res.status(201).json(order);
  } catch (e) {
    req.log.error(e, "Failed to create order");
    return res.status(500).json({ error: "Failed to create order" });
  }
});

router.patch("/orders/:id/status", async (req, res) => {
  const parsed = z.object({ status: z.enum(["Pending", "Confirmed", "Processing", "Out for Delivery", "Delivered", "Cancelled"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [order] = await db.update(ordersTable).set({ status: parsed.data.status }).where(eq(ordersTable.id, req.params.id)).returning();
    if (!order) return res.status(404).json({ error: "Not found" });
    const msgs: Record<string, string> = {
      Processing: `Order #${order.id.slice(-6).toUpperCase()} is being processed.`,
      "Out for Delivery": `Order #${order.id.slice(-6).toUpperCase()} is out for delivery!`,
      Delivered: `Order #${order.id.slice(-6).toUpperCase()} has been delivered.`,
      Cancelled: `Order #${order.id.slice(-6).toUpperCase()} has been cancelled.`,
    };
    await db.insert(notificationsTable).values({
      id: genId("notif"),
      userId: order.userId,
      title: `Order ${parsed.data.status}`,
      message: msgs[parsed.data.status] ?? "",
      type: "order",
    });
    return res.json(order);
  } catch (e) {
    req.log.error(e, "Failed to update order status");
    return res.status(500).json({ error: "Failed to update order status" });
  }
});

export default router;
