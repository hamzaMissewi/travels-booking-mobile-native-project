import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, fullName, phone, nationality } = req.body;
      console.log("[API] Register request:", {
        email,
        hasPassword: !!password,
        fullName,
        phone,
      });

      // Validate required fields
      if (!email || !password || !fullName) {
        console.error(
          "[API] Register validation failed: missing required fields"
        );
        return res
          .status(400)
          .json({ error: "Email, password, and full name are required" });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      // Validate password length
      if (password.length < 6) {
        return res
          .status(400)
          .json({ error: "Password must be at least 6 characters long" });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        console.error("[API] Register failed: email already exists");
        return res.status(400).json({ error: "Email already registered" });
      }

      console.log("[API] Creating user in database...");
      const user = await storage.createUser({
        email: email.toLowerCase().trim(),
        password: hashPassword(password),
        fullName: fullName.trim(),
        phone: phone?.trim(),
        nationality: nationality?.trim(),
      });

      console.log("[API] User created successfully:", user.id);
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword });
    } catch (error: any) {
      console.error("[API] Register error:", error);
      const statusCode = error.code === "23505" ? 400 : 500; // PostgreSQL unique violation
      res.status(statusCode).json({
        error: error.message || "Failed to create user",
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      console.log("[API] Login request:", { email, hasPassword: !!password });

      // Validate required fields
      if (!email || !password) {
        console.error(
          "[API] Login validation failed: missing email or password"
        );
        return res
          .status(400)
          .json({ error: "Email and password are required" });
      }

      // Normalize email (lowercase, trim)
      const normalizedEmail = email.toLowerCase().trim();

      const user = await storage.getUserByEmail(normalizedEmail);
      if (!user) {
        console.error("[API] Login failed: user not found");
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const hashedPassword = hashPassword(password);
      if (user.password !== hashedPassword) {
        console.error("[API] Login failed: password mismatch");
        return res.status(401).json({ error: "Invalid email or password" });
      }

      console.log("[API] Login successful for user:", user.id);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      console.error("[API] Login error:", error);
      res.status(500).json({
        error: error.message || "Login failed",
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.updateUser(req.params.id, req.body);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.get("/api/packages", async (req, res) => {
    try {
      const { type } = req.query;
      const pkgs = type
        ? await storage.getPackagesByType(type as string)
        : await storage.getPackages();
      res.json(pkgs);
    } catch (error) {
      res.status(500).json({ error: "Failed to get packages" });
    }
  });

  app.get("/api/packages/:id", async (req, res) => {
    try {
      const pkg = await storage.getPackage(req.params.id);
      if (!pkg) {
        return res.status(404).json({ error: "Package not found" });
      }
      res.json(pkg);
    } catch (error) {
      res.status(500).json({ error: "Failed to get package" });
    }
  });

  app.get("/api/packages/:id/reviews", async (req, res) => {
    try {
      const revs = await storage.getReviews(req.params.id);
      res.json(revs);
    } catch (error) {
      res.status(500).json({ error: "Failed to get reviews" });
    }
  });

  app.post("/api/packages/:id/reviews", async (req, res) => {
    try {
      const review = await storage.createReview({
        ...req.body,
        packageId: req.params.id,
      });
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.get("/api/users/:userId/bookings", async (req, res) => {
    try {
      const bookingsList = await storage.getBookings(req.params.userId);
      res.json(bookingsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to get bookings" });
    }
  });

  app.get("/api/bookings/:id", async (req, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to get booking" });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      const booking = await storage.createBooking(req.body);
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to create booking" });
    }
  });

  app.patch("/api/bookings/:id", async (req, res) => {
    try {
      const booking = await storage.updateBooking(req.params.id, req.body);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to update booking" });
    }
  });

  app.get("/api/bookings/:id/travelers", async (req, res) => {
    try {
      const travelersList = await storage.getTravelers(req.params.id);
      res.json(travelersList);
    } catch (error) {
      res.status(500).json({ error: "Failed to get travelers" });
    }
  });

  app.post("/api/bookings/:id/travelers", async (req, res) => {
    try {
      const traveler = await storage.createTraveler({
        ...req.body,
        bookingId: req.params.id,
      });
      res.json(traveler);
    } catch (error) {
      res.status(500).json({ error: "Failed to add traveler" });
    }
  });

  app.get("/api/users/:userId/messages", async (req, res) => {
    try {
      const messages = await storage.getSupportMessages(req.params.userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  app.post("/api/users/:userId/messages", async (req, res) => {
    try {
      const message = await storage.createSupportMessage({
        ...req.body,
        userId: req.params.userId,
      });
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.get("/api/users/:userId/documents", async (req, res) => {
    try {
      const docs = await storage.getUserDocuments(req.params.userId);
      res.json(docs);
    } catch (error) {
      res.status(500).json({ error: "Failed to get documents" });
    }
  });

  app.post("/api/users/:userId/documents", async (req, res) => {
    try {
      const doc = await storage.createUserDocument({
        ...req.body,
        userId: req.params.userId,
      });
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to add document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
