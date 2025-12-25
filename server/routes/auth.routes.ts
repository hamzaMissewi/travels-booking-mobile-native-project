import { Router } from "express";
import { authController, authMiddleware } from "../controllers/auth.controller";

const router = Router();

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);

// Protected routes
router.get("/me", authMiddleware, authController.getCurrentUser);

export default router;
