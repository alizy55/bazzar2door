import { pgTable, text, integer, numeric, boolean, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoryEnum = pgEnum("category", ["grocery", "hotelling", "medicine"]);
export const orderStatusEnum = pgEnum("order_status", ["Pending", "Confirmed", "Processing", "Out for Delivery", "Delivered", "Cancelled"]);
export const bookingStatusEnum = pgEnum("booking_status", ["Pending", "Confirmed", "Completed", "Cancelled"]);
export const bookingTypeEnum = pgEnum("booking_type", ["doctor", "tutor", "room"]);
export const notifTypeEnum = pgEnum("notif_type", ["order", "booking", "general"]);
export const riderStatusEnum = pgEnum("rider_status", ["Pending", "Accepted", "On the Way", "Delivered", "Cancelled"]);

export const productsTable = pgTable("products", {
  id: text("id").primaryKey(),
  category: categoryEnum("category").notNull(),
  subCategory: text("sub_category").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull().default("piece"),
  stock: integer("stock").notNull().default(0),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const medicinesTable = pgTable("medicines", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  substitute0: text("substitute_0").notNull().default(""),
  substitute1: text("substitute_1").notNull().default(""),
  substitute2: text("substitute_2").notNull().default(""),
  substitute3: text("substitute_3").notNull().default(""),
  substitute4: text("substitute_4").notNull().default(""),
  sideEffect0: text("side_effect_0").notNull().default(""),
  sideEffect1: text("side_effect_1").notNull().default(""),
  sideEffect2: text("side_effect_2").notNull().default(""),
  sideEffect3: text("side_effect_3").notNull().default(""),
  sideEffect4: text("side_effect_4").notNull().default(""),
  sideEffect5: text("side_effect_5").notNull().default(""),
  sideEffect6: text("side_effect_6").notNull().default(""),
  sideEffect7: text("side_effect_7").notNull().default(""),
  sideEffect8: text("side_effect_8").notNull().default(""),
  sideEffect9: text("side_effect_9").notNull().default(""),
  sideEffect10: text("side_effect_10").notNull().default(""),
  sideEffect11: text("side_effect_11").notNull().default(""),
  sideEffect12: text("side_effect_12").notNull().default(""),
  sideEffect13: text("side_effect_13").notNull().default(""),
  sideEffect14: text("side_effect_14").notNull().default(""),
  sideEffect15: text("side_effect_15").notNull().default(""),
  sideEffect16: text("side_effect_16").notNull().default(""),
  sideEffect17: text("side_effect_17").notNull().default(""),
  sideEffect18: text("side_effect_18").notNull().default(""),
  sideEffect19: text("side_effect_19").notNull().default(""),
  sideEffect20: text("side_effect_20").notNull().default(""),
  sideEffect21: text("side_effect_21").notNull().default(""),
  sideEffect22: text("side_effect_22").notNull().default(""),
  sideEffect23: text("side_effect_23").notNull().default(""),
  sideEffect24: text("side_effect_24").notNull().default(""),
  sideEffect25: text("side_effect_25").notNull().default(""),
  sideEffect26: text("side_effect_26").notNull().default(""),
  sideEffect27: text("side_effect_27").notNull().default(""),
  sideEffect28: text("side_effect_28").notNull().default(""),
  sideEffect29: text("side_effect_29").notNull().default(""),
  sideEffect30: text("side_effect_30").notNull().default(""),
  sideEffect31: text("side_effect_31").notNull().default(""),
  sideEffect32: text("side_effect_32").notNull().default(""),
  sideEffect33: text("side_effect_33").notNull().default(""),
  sideEffect34: text("side_effect_34").notNull().default(""),
  sideEffect35: text("side_effect_35").notNull().default(""),
  sideEffect36: text("side_effect_36").notNull().default(""),
  sideEffect37: text("side_effect_37").notNull().default(""),
  sideEffect38: text("side_effect_38").notNull().default(""),
  sideEffect39: text("side_effect_39").notNull().default(""),
  sideEffect40: text("side_effect_40").notNull().default(""),
  sideEffect41: text("side_effect_41").notNull().default(""),
  use0: text("use_0").notNull().default(""),
  use1: text("use_1").notNull().default(""),
  use2: text("use_2").notNull().default(""),
  use3: text("use_3").notNull().default(""),
  use4: text("use_4").notNull().default(""),
  use5: text("use_5").notNull().default(""),
  use6: text("use_6").notNull().default(""),
  use7: text("use_7").notNull().default(""),
  use8: text("use_8").notNull().default(""),
  use9: text("use_9").notNull().default(""),
  use10: text("use_10").notNull().default(""),
  use11: text("use_11").notNull().default(""),
  use12: text("use_12").notNull().default(""),
  use13: text("use_13").notNull().default(""),
  use14: text("use_14").notNull().default(""),
  use15: text("use_15").notNull().default(""),
  use16: text("use_16").notNull().default(""),
  use17: text("use_17").notNull().default(""),
  use18: text("use_18").notNull().default(""),
  use19: text("use_19").notNull().default(""),
  use20: text("use_20").notNull().default(""),
  use21: text("use_21").notNull().default(""),
  use22: text("use_22").notNull().default(""),
  use23: text("use_23").notNull().default(""),
  use24: text("use_24").notNull().default(""),
  use25: text("use_25").notNull().default(""),
  use26: text("use_26").notNull().default(""),
  use27: text("use_27").notNull().default(""),
  use28: text("use_28").notNull().default(""),
  use29: text("use_29").notNull().default(""),
  use30: text("use_30").notNull().default(""),
  use31: text("use_31").notNull().default(""),
  chemicalClass: text("chemical_class").notNull().default(""),
  habitForming: text("habit_forming").notNull().default(""),
  therapeuticClass: text("therapeutic_class").notNull().default(""),
  actionClass: text("action_class").notNull().default(""),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const doctorsTable = pgTable("doctors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  specialty: text("specialty").notNull(),
  hospital: text("hospital").notNull(),
  experienceYears: integer("experience_years").notNull().default(0),
  fee: numeric("fee", { precision: 10, scale: 2 }).notNull(),
  availableDays: text("available_days").notNull().default(""),
  availableTime: text("available_time").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tutorsTable = pgTable("tutors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  grade: text("grade").notNull(),
  experienceYears: integer("experience_years").notNull().default(0),
  hourlyRate: numeric("hourly_rate", { precision: 10, scale: 2 }).notNull(),
  mode: text("mode").notNull().default("Online"),
  rating: numeric("rating", { precision: 3, scale: 1 }).notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const roomsTable = pgTable("rooms", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull().default(""),
  pricePerNight: numeric("price_per_night", { precision: 10, scale: 2 }).notNull(),
  capacity: integer("capacity").notNull().default(1),
  available: boolean("available").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ordersTable = pgTable("orders", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  items: jsonb("items").notNull(),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  status: orderStatusEnum("status").notNull().default("Pending"),
  deliveryAddress: text("delivery_address").notNull().default(""),
  area: text("area").notNull().default(""),
  phone: text("phone").notNull().default(""),
  latitude: numeric("latitude", { precision: 10, scale: 7 }),
  longitude: numeric("longitude", { precision: 10, scale: 7 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookingsTable = pgTable("bookings", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  type: bookingTypeEnum("type").notNull(),
  resourceId: text("resource_id").notNull(),
  resourceName: text("resource_name").notNull(),
  date: text("date").notNull(),
  notes: text("notes").notNull().default(""),
  totalPrice: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  status: bookingStatusEnum("status").notNull().default("Pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const riderBookingsTable = pgTable("rider_bookings", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  phone: text("phone").notNull(),
  pickupAddress: text("pickup_address").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  description: text("description").notNull().default(""),
  status: riderStatusEnum("status").notNull().default("Pending"),
  fee: numeric("fee", { precision: 10, scale: 2 }).notNull().default("50"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notificationsTable = pgTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: notifTypeEnum("type").notNull().default("general"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ createdAt: true });
export const insertMedicineSchema = createInsertSchema(medicinesTable).omit({ createdAt: true });
export const insertDoctorSchema = createInsertSchema(doctorsTable).omit({ createdAt: true });
export const insertTutorSchema = createInsertSchema(tutorsTable).omit({ createdAt: true });
export const insertRoomSchema = createInsertSchema(roomsTable).omit({ createdAt: true });
export const insertOrderSchema = createInsertSchema(ordersTable).omit({ createdAt: true });
export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ createdAt: true });
export const insertNotificationSchema = createInsertSchema(notificationsTable).omit({ createdAt: true });
export const insertRiderBookingSchema = createInsertSchema(riderBookingsTable).omit({ createdAt: true });

export const phoneUsersTable = pgTable("phone_users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  passwordHash: text("password_hash"),
  profileImage: text("profile_image"),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const phoneOtpTable = pgTable("phone_otp", {
  id: text("id").primaryKey(),
  phone: text("phone").notNull(),
  otp: text("otp").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PhoneUser = typeof phoneUsersTable.$inferSelect;
export type PhoneOtp = typeof phoneOtpTable.$inferSelect;

export type Product = typeof productsTable.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Medicine = typeof medicinesTable.$inferSelect;
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;
export type Doctor = typeof doctorsTable.$inferSelect;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Tutor = typeof tutorsTable.$inferSelect;
export type InsertTutor = z.infer<typeof insertTutorSchema>;
export type Room = typeof roomsTable.$inferSelect;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Order = typeof ordersTable.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Notification = typeof notificationsTable.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type RiderBooking = typeof riderBookingsTable.$inferSelect;
export type InsertRiderBooking = z.infer<typeof insertRiderBookingSchema>;
