import { Router, Request, Response } from "express";
import { hashPassword, verifyPassword, createSession, deleteSession } from "../lib/auth";
import prisma from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// Normalize userType to match Prisma enum
function normalizeUserType(userType: string | undefined): "INDIVIDUAL" | "SME" | "CORPORATE" | "FREELANCER" | undefined {
  if (!userType) return undefined;
  const normalized = userType.toUpperCase();
  if (normalized === "FREELANCER") return "FREELANCER";
  if (normalized === "SME" || normalized === "BUSINESS") return "SME";
  if (normalized === "CORPORATE") return "CORPORATE";
  if (normalized === "INDIVIDUAL") return "INDIVIDUAL";
  return undefined;
}

router.post("/signup", async (req: Request, res: Response) => {
  try {
    const { email, password, name, phone, userType, tin } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        phone,
        userType: normalizeUserType(userType),
        tin,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        userType: true,
        tin: true,
        createdAt: true,
      },
    });

    // Create session
    const token = await createSession(user.id);

    res.status(201).json({ user, token });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Failed to create account" });
  }
});

router.post("/signin", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Verify password
    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Create session
    const token = await createSession(user.id);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        userType: user.userType,
        tin: user.tin,
      },
      token,
    });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ error: "Failed to sign in" });
  }
});

router.post("/signout", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.substring(7);
      await deleteSession(token);
    }
    res.json({ message: "Signed out successfully" });
  } catch (error) {
    console.error("Signout error:", error);
    res.status(500).json({ error: "Failed to sign out" });
  }
});

router.get("/me", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        userType: true,
        tin: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Failed to get user" });
  }
});

export default router;

