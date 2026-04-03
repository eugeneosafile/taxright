import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const calculations = await prisma.taxCalculation.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ calculations });
  } catch (error) {
    console.error("Get tax calculations error:", error);
    res.status(500).json({ error: "Failed to get tax calculations" });
  }
});

router.get("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const calculation = await prisma.taxCalculation.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!calculation) {
      return res.status(404).json({ error: "Calculation not found" });
    }

    res.json({ calculation });
  } catch (error) {
    console.error("Get tax calculation error:", error);
    res.status(500).json({ error: "Failed to get tax calculation" });
  }
});

router.post("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { calculationType, inputData, resultData, notes } = req.body;

    const calculation = await prisma.taxCalculation.create({
      data: {
        userId: req.userId!,
        calculationType,
        inputData,
        resultData,
        notes,
      },
    });

    res.status(201).json({ calculation });
  } catch (error) {
    console.error("Create tax calculation error:", error);
    res.status(500).json({ error: "Failed to save calculation" });
  }
});

router.put("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { inputData, resultData, notes } = req.body;

    const calculation = await prisma.taxCalculation.updateMany({
      where: {
        id,
        userId: req.userId,
      },
      data: {
        inputData,
        resultData,
        notes,
      },
    });

    if (calculation.count === 0) {
      return res.status(404).json({ error: "Calculation not found" });
    }

    res.json({ message: "Calculation updated" });
  } catch (error) {
    console.error("Update tax calculation error:", error);
    res.status(500).json({ error: "Failed to update calculation" });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const calculation = await prisma.taxCalculation.deleteMany({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (calculation.count === 0) {
      return res.status(404).json({ error: "Calculation not found" });
    }

    res.json({ message: "Calculation deleted" });
  } catch (error) {
    console.error("Delete tax calculation error:", error);
    res.status(500).json({ error: "Failed to delete calculation" });
  }
});

export default router;

