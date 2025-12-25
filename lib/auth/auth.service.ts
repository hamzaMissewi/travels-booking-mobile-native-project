import { SignJWT, jwtVerify } from "jose";
import { prisma } from "../prisma";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_EXPIRES_IN = "7d";

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
  };
  token: string;
  refreshToken: string;
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    throw new Error("Invalid email or password");
  }

  // Generate tokens
  const token = await generateToken(user.id);
  const refreshToken = randomUUID();

  // Update user's refresh token
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken },
  });

  // Create session
  await prisma.session.create({
    data: {
      userId: user.id,
      refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    token,
    refreshToken,
  };
}

export async function register(
  email: string,
  password: string,
  name?: string
): Promise<AuthResponse> {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  const refreshToken = randomUUID();

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      refreshToken,
    },
  });

  // Generate token
  const token = await generateToken(user.id);

  // Create session
  await prisma.session.create({
    data: {
      userId: user.id,
      refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    token,
    refreshToken,
  };
}

export async function refreshAccessToken(
  refreshToken: string
): Promise<{ token: string }> {
  // Find session
  const session = await prisma.session.findUnique({
    where: { refreshToken },
    include: { user: true },
  });

  if (!session || new Date() > session.expiresAt) {
    throw new Error("Invalid or expired refresh token");
  }

  // Generate new access token
  const token = await generateToken(session.userId);

  return { token };
}

export async function logout(refreshToken: string): Promise<void> {
  // Delete session
  await prisma.session.deleteMany({
    where: { refreshToken },
  });
}

async function generateToken(userId: string): Promise<string> {
  const secret = new TextEncoder().encode(JWT_SECRET);

  return await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRES_IN)
    .sign(secret);
}

export async function verifyToken(token: string): Promise<{ userId: string }> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return { userId: payload.userId as string };
  } catch (error) {
    throw new Error("Invalid token");
  }
}
