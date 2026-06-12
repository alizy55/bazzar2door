import { Router } from "express";
import { db, productsTable, medicinesTable, doctorsTable, tutorsTable, phoneUsersTable } from "@workspace/db";

const router = Router();

router.get("/export/db", async (req, res) => {
  try {
    const [products, medicines, doctors, tutors, users] = await Promise.all([
      db.select().from(productsTable).limit(10000),
      db.select().from(medicinesTable).limit(20000),
      db.select().from(doctorsTable).limit(1000),
      db.select().from(tutorsTable).limit(1000),
      db.select({
        id: phoneUsersTable.id,
        name: phoneUsersTable.name,
        phone: phoneUsersTable.phone,
        isAdmin: phoneUsersTable.isAdmin,
        profileImage: phoneUsersTable.profileImage,
        createdAt: phoneUsersTable.createdAt,
      }).from(phoneUsersTable).limit(10000),
    ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      summary: {
        products: products.length,
        medicines: medicines.length,
        doctors: doctors.length,
        tutors: tutors.length,
        users: users.length,
      },
      products,
      medicines,
      doctors,
      tutors,
      users,
    };

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="bazaar2door_export_${Date.now()}.json"`);
    return res.json(exportData);
  } catch (e) {
    req.log.error(e, "export failed");
    return res.status(500).json({ error: "Export failed" });
  }
});

router.get("/export/medicines", async (req, res) => {
  try {
    const medicines = await db.select().from(medicinesTable).limit(20000);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="medicines_${Date.now()}.json"`);
    return res.json({ count: medicines.length, medicines });
  } catch (e) {
    req.log.error(e, "medicines export failed");
    return res.status(500).json({ error: "Medicines export failed" });
  }
});

router.get("/export/products", async (req, res) => {
  try {
    const products = await db.select().from(productsTable).limit(10000);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="products_${Date.now()}.json"`);
    return res.json({ count: products.length, products });
  } catch (e) {
    req.log.error(e, "products export failed");
    return res.status(500).json({ error: "Products export failed" });
  }
});

router.get("/export/users", async (req, res) => {
  try {
    const users = await db.select({
      id: phoneUsersTable.id,
      name: phoneUsersTable.name,
      phone: phoneUsersTable.phone,
      isAdmin: phoneUsersTable.isAdmin,
      profileImage: phoneUsersTable.profileImage,
      createdAt: phoneUsersTable.createdAt,
    }).from(phoneUsersTable).limit(10000);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="users_${Date.now()}.json"`);
    return res.json({ count: users.length, users });
  } catch (e) {
    req.log.error(e, "users export failed");
    return res.status(500).json({ error: "Users export failed" });
  }
});

export default router;
