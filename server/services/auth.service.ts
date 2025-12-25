import { eq } from "drizzle-orm";
import * as bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { db } from "../db";
import { users } from "shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_here";
const JWT_EXPIRES_IN = "7d";

// Zod schemas for validation
export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;

interface AuthResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone?: string;
  };
  token: string;
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, input.email),
    });

    if (existingUser) {
      throw new Error("Email already in use");
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(input.password, salt);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email: input.email,
        password: hashedPassword,
        fullName: input.fullName,
        phone: input.phone,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
      });

    // Generate JWT token
    const token = this.generateToken(newUser.id);

    return {
      user: newUser,
      token,
    };
  },

  async login(input: LoginInput): Promise<AuthResponse> {
    // Find user by email
    const user = await db.query.users.findFirst({
      where: eq(users.email, input.email),
    });

    if (!user) {
      throw new Error("Invalid credentials");
    }

    // Check password
    const isMatch = await bcrypt.compare(input.password, user.password);
    if (!isMatch) {
      throw new Error("Invalid credentials");
    }

    // Generate JWT token
    const token = this.generateToken(user.id);

    // Return user data without password
    const { password, ...userData } = user;

    return {
      user: userData,
      token,
    };
  },

  async getCurrentUser(userId: string) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        isGroupLeader: true,
        preferredLanguage: true,
        preferredCurrency: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  },

  generateToken(userId: string): string {
    return jwt.sign({ id: userId }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
  },

  verifyToken(token: string): { id: string } | null {
    try {
      return jwt.verify(token, JWT_SECRET) as { id: string };
    } catch (error) {
      return null;
    }
  },
};
