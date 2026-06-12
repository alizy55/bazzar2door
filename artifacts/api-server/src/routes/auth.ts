import { Router } from "express";
import { eq } from "drizzle-orm";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { db, phoneUsersTable } from "@workspace/db";

const scryptAsync = promisify(scrypt);
const router = Router();

function genId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\s|-/g, "").trim();
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const keyBuffer = Buffer.from(hash, "hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return timingSafeEqual(keyBuffer, derived);
}

const HARDCODED_ADMIN_PHONE = "923279122759";

router.post("/auth/signup", async (req, res) => {
  try {
    const { name, phone, password } = req.body as { name?: string; phone?: string; password?: string };
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    if (!phone?.trim()) return res.status(400).json({ error: "Phone number is required" });
    if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });

    const normalizedPhone = normalizePhone(phone);
    if (normalizedPhone.length < 10) return res.status(400).json({ error: "Invalid phone number" });

    const existing = await db.select().from(phoneUsersTable).where(eq(phoneUsersTable.phone, normalizedPhone)).limit(1);
    if (existing.length > 0) return res.status(409).json({ error: "An account with this phone number already exists. Please log in." });

    const passwordHash = await hashPassword(password);
    const isAdmin = normalizedPhone === HARDCODED_ADMIN_PHONE;
    const [user] = await db
      .insert(phoneUsersTable)
      .values({ id: genId("usr"), name: name.trim(), phone: normalizedPhone, passwordHash, isAdmin })
      .returning();

    const { passwordHash: _, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  } catch (e) {
    req.log.error(e, "signup failed");
    return res.status(500).json({ error: "Signup failed. Please try again." });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const { phone, password } = req.body as { phone?: string; password?: string };
    if (!phone?.trim()) return res.status(400).json({ error: "Phone number is required" });
    if (!password) return res.status(400).json({ error: "Password is required" });

    const normalizedPhone = normalizePhone(phone);
    const [user] = await db.select().from(phoneUsersTable).where(eq(phoneUsersTable.phone, normalizedPhone)).limit(1);
    if (!user) return res.status(401).json({ error: "No account found with this phone number. Please sign up first." });
    if (!user.passwordHash) return res.status(401).json({ error: "This account was created with OTP. Please contact support." });

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Incorrect password. Please try again." });

    const { passwordHash: _, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  } catch (e) {
    req.log.error(e, "login failed");
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
});

router.get("/auth/user/:phone", async (req, res) => {
  try {
    const normalizedPhone = normalizePhone(req.params.phone);
    const [user] = await db.select().from(phoneUsersTable).where(eq(phoneUsersTable.phone, normalizedPhone)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });
    const { passwordHash: _, ...safeUser } = user;
    return res.json(safeUser);
  } catch (e) {
    req.log.error(e, "get user failed");
    return res.status(500).json({ error: "Failed to get user" });
  }
});

router.get("/auth/users", async (req, res) => {
  try {
    const users = await db.select({
      id: phoneUsersTable.id,
      name: phoneUsersTable.name,
      phone: phoneUsersTable.phone,
      isAdmin: phoneUsersTable.isAdmin,
      profileImage: phoneUsersTable.profileImage,
      createdAt: phoneUsersTable.createdAt,
    }).from(phoneUsersTable).orderBy(phoneUsersTable.createdAt);
    return res.json(users);
  } catch (e) {
    req.log.error(e, "list users failed");
    return res.status(500).json({ error: "Failed to list users" });
  }
});

router.patch("/auth/user/:id", async (req, res) => {
  try {
    const { name, profileImage } = req.body as { name?: string; profileImage?: string };
    const updates: Record<string, unknown> = {};
    if (name?.trim()) updates.name = name.trim();
    if (typeof profileImage === "string") updates.profileImage = profileImage;
    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "Nothing to update" });
    const [user] = await db
      .update(phoneUsersTable)
      .set(updates as any)
      .where(eq(phoneUsersTable.id, req.params.id))
      .returning();
    if (!user) return res.status(404).json({ error: "User not found" });
    const { passwordHash: _, ...safeUser } = user;
    return res.json(safeUser);
  } catch (e) {
    req.log.error(e, "update user failed");
    return res.status(500).json({ error: "Failed to update user" });
  }
});

// Admin promotes another user — requires admin's own password for confirmation
router.post("/auth/make-admin", async (req, res) => {
  try {
    const { adminPhone, adminPassword, targetPhone } = req.body as {
      adminPhone?: string;
      adminPassword?: string;
      targetPhone?: string;
    };

    if (!adminPhone || !adminPassword || !targetPhone) {
      return res.status(400).json({ error: "adminPhone, adminPassword, and targetPhone are required" });
    }

    const normalizedAdmin = normalizePhone(adminPhone);
    const normalizedTarget = normalizePhone(targetPhone);

    // Verify requester is actually an admin
    const [adminUser] = await db.select().from(phoneUsersTable).where(eq(phoneUsersTable.phone, normalizedAdmin)).limit(1);
    if (!adminUser) return res.status(401).json({ error: "Admin user not found" });
    if (!adminUser.isAdmin) return res.status(403).json({ error: "You are not an admin" });
    if (!adminUser.passwordHash) return res.status(401).json({ error: "Admin has no password set" });

    const valid = await verifyPassword(adminPassword, adminUser.passwordHash);
    if (!valid) return res.status(401).json({ error: "Incorrect admin password" });

    // Find target user
    const [targetUser] = await db.select().from(phoneUsersTable).where(eq(phoneUsersTable.phone, normalizedTarget)).limit(1);
    if (!targetUser) return res.status(404).json({ error: "Target user not found. They must sign up first." });

    // Grant admin
    const [updated] = await db
      .update(phoneUsersTable)
      .set({ isAdmin: true })
      .where(eq(phoneUsersTable.phone, normalizedTarget))
      .returning();

    const { passwordHash: _, ...safeUser } = updated;
    return res.json({ success: true, user: safeUser, message: `${updated.name} is now an admin` });
  } catch (e) {
    req.log.error(e, "make-admin failed");
    return res.status(500).json({ error: "Failed to grant admin" });
  }
});

// Admin revokes admin from a user
router.post("/auth/revoke-admin", async (req, res) => {
  try {
    const { adminPhone, adminPassword, targetPhone } = req.body as {
      adminPhone?: string;
      adminPassword?: string;
      targetPhone?: string;
    };

    if (!adminPhone || !adminPassword || !targetPhone) {
      return res.status(400).json({ error: "adminPhone, adminPassword, and targetPhone are required" });
    }

    const normalizedAdmin = normalizePhone(adminPhone);
    const normalizedTarget = normalizePhone(targetPhone);

    if (normalizedAdmin === normalizedTarget) {
      return res.status(400).json({ error: "You cannot revoke your own admin access" });
    }

    const [adminUser] = await db.select().from(phoneUsersTable).where(eq(phoneUsersTable.phone, normalizedAdmin)).limit(1);
    if (!adminUser || !adminUser.isAdmin) return res.status(403).json({ error: "You are not an admin" });
    if (!adminUser.passwordHash) return res.status(401).json({ error: "Admin has no password set" });

    const valid = await verifyPassword(adminPassword, adminUser.passwordHash);
    if (!valid) return res.status(401).json({ error: "Incorrect admin password" });

    if (normalizedTarget === HARDCODED_ADMIN_PHONE) {
      return res.status(400).json({ error: "Cannot revoke the primary admin" });
    }

    const [updated] = await db
      .update(phoneUsersTable)
      .set({ isAdmin: false })
      .where(eq(phoneUsersTable.phone, normalizedTarget))
      .returning();

    if (!updated) return res.status(404).json({ error: "Target user not found" });
    const { passwordHash: _, ...safeUser } = updated;
    return res.json({ success: true, user: safeUser, message: `${updated.name} admin access removed` });
  } catch (e) {
    req.log.error(e, "revoke-admin failed");
    return res.status(500).json({ error: "Failed to revoke admin" });
  }
});

export default router;
