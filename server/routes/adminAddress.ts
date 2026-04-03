import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";

const router = Router();

// Get admin address by purpose (public endpoint - no auth required for support emails)
router.get("/:purpose", async (req, res: Response) => {
  try {
    const { purpose } = req.params;
    
    const adminAddress = await prisma.adminAddress.findFirst({
      where: { 
        purpose: {
          equals: purpose,
          mode: "insensitive", // Case-insensitive search
        },
      },
    });

    if (!adminAddress) {
      return res.status(404).json({ error: `No admin address found for purpose: ${purpose}` });
    }

    res.json({ adminAddress });
  } catch (error) {
    console.error("Get admin address error:", error);
    res.status(500).json({ error: "Failed to get admin address" });
  }
});

// Get all admin addresses (admin only - requires auth)
router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const addresses = await prisma.adminAddress.findMany({
      orderBy: { purpose: "asc" },
    });

    res.json({ addresses });
  } catch (error) {
    console.error("Get admin addresses error:", error);
    res.status(500).json({ error: "Failed to get admin addresses" });
  }
});

export default router;

