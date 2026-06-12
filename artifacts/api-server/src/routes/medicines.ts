import { Router } from "express";
import { eq, ilike, count, sql } from "drizzle-orm";
import { db, medicinesTable } from "@workspace/db";

const router = Router();

router.get("/medicines", async (req, res) => {
  try {
    const q = ((req.query.q as string) || "").trim();
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));
    const offset = (page - 1) * limit;

    const where = q ? ilike(medicinesTable.name, `%${q}%`) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(medicinesTable)
      .where(where);

    const rows = await db
      .select()
      .from(medicinesTable)
      .where(where)
      .orderBy(sql`LOWER(${medicinesTable.name})`)
      .limit(limit)
      .offset(offset);

    res.json({ data: rows, total: Number(total), page, limit });
  } catch (e) {
    req.log.error(e, "Failed to fetch medicines");
    res.status(500).json({ error: "Failed to fetch medicines" });
  }
});

router.post("/medicines", async (req, res) => {
  try {
    const [row] = await db.insert(medicinesTable).values(req.body).returning();
    res.status(201).json(row);
  } catch (e) {
    req.log.error(e, "Failed to create medicine");
    res.status(500).json({ error: "Failed to create medicine" });
  }
});

router.put("/medicines/:id", async (req, res) => {
  try {
    const [row] = await db
      .update(medicinesTable)
      .set(req.body)
      .where(eq(medicinesTable.id, req.params.id))
      .returning();
    if (!row) {
      res.status(404).json({ error: "Medicine not found" });
      return;
    }
    res.json(row);
  } catch (e) {
    req.log.error(e, "Failed to update medicine");
    res.status(500).json({ error: "Failed to update medicine" });
  }
});

router.delete("/medicines/:id", async (req, res) => {
  try {
    await db.delete(medicinesTable).where(eq(medicinesTable.id, req.params.id));
    res.json({ success: true });
  } catch (e) {
    req.log.error(e, "Failed to delete medicine");
    res.status(500).json({ error: "Failed to delete medicine" });
  }
});

export default router;
