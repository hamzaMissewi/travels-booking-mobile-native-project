import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  nationality: text("nationality"),
  preferredLanguage: text("preferred_language").default("en"),
  preferredCurrency: text("preferred_currency").default("EUR"),
  isGroupLeader: boolean("is_group_leader").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userDocuments = pgTable("user_documents", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  documentType: text("document_type").notNull(),
  documentNumber: text("document_number"),
  expiryDate: text("expiry_date"),
  issuingCountry: text("issuing_country"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const packages = pgTable("packages", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  titleAr: text("title_ar"),
  titleFr: text("title_fr"),
  description: text("description").notNull(),
  descriptionAr: text("description_ar"),
  descriptionFr: text("description_fr"),
  packageType: text("package_type").notNull(),
  departureCountry: text("departure_country").notNull(),
  departureCity: text("departure_city").notNull(),
  destination: text("destination").notNull(),
  duration: integer("duration").notNull(),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default("EUR"),
  maxGroupSize: integer("max_group_size").default(50),
  availableSpots: integer("available_spots").default(50),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  hotelName: text("hotel_name"),
  hotelRating: integer("hotel_rating"),
  airlineName: text("airline_name"),
  included: json("included").$type<string[]>().default([]),
  excluded: json("excluded").$type<string[]>().default([]),
  itinerary: json("itinerary").$type<{ day: number; title: string; description: string }[]>().default([]),
  images: json("images").$type<string[]>().default([]),
  rating: decimal("rating", { precision: 2, scale: 1 }).default("4.5"),
  reviewCount: integer("review_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  packageId: varchar("package_id").notNull().references(() => packages.id),
  bookingReference: text("booking_reference").notNull().unique(),
  status: text("status").default("pending"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default("EUR"),
  travelersCount: integer("travelers_count").default(1),
  departureDate: text("departure_date").notNull(),
  extras: json("extras").$type<{ visa: boolean; insurance: boolean; privateTransfer: boolean; guidedTours: boolean }>(),
  promoCode: text("promo_code"),
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default("0"),
  paymentMethod: text("payment_method"),
  paymentStatus: text("payment_status").default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const travelers = pgTable("travelers", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull().references(() => bookings.id),
  fullName: text("full_name").notNull(),
  passportNumber: text("passport_number"),
  passportExpiry: text("passport_expiry"),
  dateOfBirth: text("date_of_birth"),
  nationality: text("nationality"),
  gender: text("gender"),
  roomPreference: text("room_preference"),
  specialRequests: text("special_requests"),
});

export const reviews = pgTable("reviews", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  packageId: varchar("package_id").notNull().references(() => packages.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const supportMessages = pgTable("support_messages", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  isFromUser: boolean("is_from_user").default(true),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  documents: many(userDocuments),
  bookings: many(bookings),
  reviews: many(reviews),
  supportMessages: many(supportMessages),
}));

export const userDocumentsRelations = relations(userDocuments, ({ one }) => ({
  user: one(users, { fields: [userDocuments.userId], references: [users.id] }),
}));

export const packagesRelations = relations(packages, ({ many }) => ({
  bookings: many(bookings),
  reviews: many(reviews),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  package: one(packages, { fields: [bookings.packageId], references: [packages.id] }),
  travelers: many(travelers),
}));

export const travelersRelations = relations(travelers, ({ one }) => ({
  booking: one(bookings, { fields: [travelers.bookingId], references: [bookings.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  package: one(packages, { fields: [reviews.packageId], references: [packages.id] }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));

export const supportMessagesRelations = relations(supportMessages, ({ one }) => ({
  user: one(users, { fields: [supportMessages.userId], references: [users.id] }),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  fullName: true,
  phone: true,
  nationality: true,
});

export const insertPackageSchema = createInsertSchema(packages);
export const insertBookingSchema = createInsertSchema(bookings);
export const insertTravelerSchema = createInsertSchema(travelers);
export const insertReviewSchema = createInsertSchema(reviews);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Traveler = typeof travelers.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type UserDocument = typeof userDocuments.$inferSelect;
export type SupportMessage = typeof supportMessages.$inferSelect;
