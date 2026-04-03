import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";

const router = Router();

// Test endpoint to verify admin address configuration
router.get("/admin-address", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const adminAddress = await prisma.adminAddress.findFirst({
      where: {
        purpose: {
          equals: "filing assistance",
          mode: "insensitive",
        },
      },
    });

    if (!adminAddress) {
      return res.status(404).json({ error: "Filing assistance admin address not found" });
    }

    res.json({
      success: true,
      adminAddress: {
        email: adminAddress.email,
        purpose: adminAddress.purpose,
      },
      smtpConfigured: !!(process.env.SMTP_USER && process.env.SMTP_PASS),
      environment: process.env.NODE_ENV || "development",
    });
  } catch (error) {
    console.error("Test admin address error:", error);
    res.status(500).json({ error: "Failed to get admin address" });
  }
});

export default router;

