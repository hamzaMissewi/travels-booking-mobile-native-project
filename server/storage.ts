import {
  users,
  packages,
  bookings,
  travelers,
  reviews,
  supportMessages,
  userDocuments,
  type User,
  type InsertUser,
  type Package,
  type Booking,
  type Traveler,
  type Review,
  type SupportMessage,
  type UserDocument,
} from "shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;

  getPackages(): Promise<Package[]>;
  getPackage(id: string): Promise<Package | undefined>;
  getPackagesByType(type: string): Promise<Package[]>;

  getBookings(userId: string): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: any): Promise<Booking>;
  updateBooking(
    id: string,
    data: Partial<Booking>
  ): Promise<Booking | undefined>;

  getTravelers(bookingId: string): Promise<Traveler[]>;
  createTraveler(traveler: any): Promise<Traveler>;

  getReviews(packageId: string): Promise<Review[]>;
  createReview(review: any): Promise<Review>;

  getSupportMessages(userId: string): Promise<SupportMessage[]>;
  createSupportMessage(message: any): Promise<SupportMessage>;

  getUserDocuments(userId: string): Promise<UserDocument[]>;
  createUserDocument(doc: any): Promise<UserDocument>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getPackages(): Promise<Package[]> {
    return db
      .select()
      .from(packages)
      .where(eq(packages.isActive, true))
      .orderBy(desc(packages.createdAt));
  }

  async getPackage(id: string): Promise<Package | undefined> {
    const [pkg] = await db.select().from(packages).where(eq(packages.id, id));
    return pkg || undefined;
  }

  async getPackagesByType(type: string): Promise<Package[]> {
    return db
      .select()
      .from(packages)
      .where(and(eq(packages.packageType, type), eq(packages.isActive, true)));
  }

  async getBookings(userId: string): Promise<Booking[]> {
    return db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, id));
    return booking || undefined;
  }

  async createBooking(booking: any): Promise<Booking> {
    const bookingReference = `HU${Date.now().toString(36).toUpperCase()}${randomUUID().slice(0, 4).toUpperCase()}`;
    const [newBooking] = await db
      .insert(bookings)
      .values({ ...booking, bookingReference })
      .returning();
    return newBooking;
  }

  async updateBooking(
    id: string,
    data: Partial<Booking>
  ): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return booking || undefined;
  }

  async getTravelers(bookingId: string): Promise<Traveler[]> {
    return db
      .select()
      .from(travelers)
      .where(eq(travelers.bookingId, bookingId));
  }

  async createTraveler(traveler: any): Promise<Traveler> {
    const [newTraveler] = await db
      .insert(travelers)
      .values(traveler)
      .returning();
    return newTraveler;
  }

  async getReviews(packageId: string): Promise<Review[]> {
    return db
      .select()
      .from(reviews)
      .where(eq(reviews.packageId, packageId))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(review: any): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getSupportMessages(userId: string): Promise<SupportMessage[]> {
    return db
      .select()
      .from(supportMessages)
      .where(eq(supportMessages.userId, userId))
      .orderBy(supportMessages.createdAt);
  }

  async createSupportMessage(message: any): Promise<SupportMessage> {
    const [newMessage] = await db
      .insert(supportMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getUserDocuments(userId: string): Promise<UserDocument[]> {
    return db
      .select()
      .from(userDocuments)
      .where(eq(userDocuments.userId, userId));
  }

  async createUserDocument(doc: any): Promise<UserDocument> {
    const [newDoc] = await db.insert(userDocuments).values(doc).returning();
    return newDoc;
  }
}

export const storage = new DatabaseStorage();
