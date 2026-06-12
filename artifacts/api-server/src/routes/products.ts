import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, productsTable, insertProductSchema } from "@workspace/db";

const router = Router();

router.get("/products", async (req, res) => {
  try {
    const { category, subCategory } = req.query as { category?: string; subCategory?: string };
    const conditions = [];
    if (category) conditions.push(eq(productsTable.category, category as any));
    if (subCategory) conditions.push(eq(productsTable.subCategory, subCategory));
    const rows = await db
      .select()
      .from(productsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(productsTable.createdAt);
    return res.json(rows);
  } catch (e) {
    req.log.error(e, "Failed to get products");
    return res.status(500).json({ error: "Failed to get products" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(productsTable).where(eq(productsTable.id, req.params.id));
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to get product");
    return res.status(500).json({ error: "Failed to get product" });
  }
});

router.post("/products", async (req, res) => {
  const parsed = insertProductSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.insert(productsTable).values(parsed.data).returning();
    return res.status(201).json(row);
  } catch (e) {
    req.log.error(e, "Failed to create product");
    return res.status(500).json({ error: "Failed to create product" });
  }
});

router.put("/products/:id", async (req, res) => {
  const parsed = insertProductSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
  try {
    const [row] = await db.update(productsTable).set(parsed.data).where(eq(productsTable.id, req.params.id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    return res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to update product");
    return res.status(500).json({ error: "Failed to update product" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.id, req.params.id));
    return res.json({ success: true });
  } catch (e) {
    req.log.error(e, "Failed to delete product");
    return res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;
