import { Request, Response } from "express";
import { z } from "zod";
import {
  authService,
  registerSchema,
  loginSchema,
} from "../services/auth.service";

export const authController = {
  async register(req: Request, res: Response) {
    try {
      // Validate request body
      const validatedData = registerSchema.parse(req.body);

      // Register user
      const result = await authService.register(validatedData);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation error",
            details: error.errors,
          },
        });
      }

      res.status(400).json({
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Registration failed",
        },
      });
    }
  },

  async login(req: Request, res: Response) {
    try {
      // Validate request body
      const validatedData = loginSchema.parse(req.body);

      // Login user
      const result = await authService.login(validatedData);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation error",
            details: error.errors,
          },
        });
      }

      res.status(401).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : "Login failed",
        },
      });
    }
  },

  async getCurrentUser(req: Request, res: Response) {
    try {
      // The user ID is set by the auth middleware
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: { message: "Not authenticated" },
        });
      }

      // Get current user
      const user = await authService.getCurrentUser(userId);

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          message:
            error instanceof Error ? error.message : "Failed to fetch user",
        },
      });
    }
  },
};

// Auth middleware
export const authMiddleware = async (
  req: any,
  res: Response,
  next: Function
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: { message: "No token provided" },
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = authService.verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        error: { message: "Invalid or expired token" },
      });
    }

    // Attach user to request
    req.user = { id: decoded.id };
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: { message: "Not authorized" },
    });
  }
};
