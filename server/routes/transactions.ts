import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId },
      orderBy: { date: "desc" },
    });
    res.json({ transactions });
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({ error: "Failed to get transactions" });
  }
});

router.post("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { date, description, amount, type, category, uploadId } = req.body;

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.userId!,
        date: new Date(date),
        description,
        amount,
        type,
        category,
        uploadId,
      },
    });

    res.status(201).json({ transaction });
  } catch (error) {
    console.error("Create transaction error:", error);
    res.status(500).json({ error: "Failed to create transaction" });
  }
});

router.post("/bulk", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { transactions, uploadId } = req.body;

    const created = await prisma.transaction.createMany({
      data: transactions.map((t: any) => ({
        userId: req.userId!,
        date: new Date(t.date),
        description: t.description,
        amount: t.amount,
        type: t.type,
        category: t.category,
        uploadId,
      })),
    });

    res.status(201).json({ count: created.count });
  } catch (error) {
    console.error("Bulk create transactions error:", error);
    res.status(500).json({ error: "Failed to create transactions" });
  }
});

router.put("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { date, description, amount, type, category } = req.body;

    const transaction = await prisma.transaction.updateMany({
      where: {
        id,
        userId: req.userId,
      },
      data: {
        date: date ? new Date(date) : undefined,
        description,
        amount,
        type,
        category,
      },
    });

    if (transaction.count === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({ message: "Transaction updated" });
  } catch (error) {
    console.error("Update transaction error:", error);
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const transaction = await prisma.transaction.deleteMany({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (transaction.count === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({ message: "Transaction deleted" });
  } catch (error) {
    console.error("Delete transaction error:", error);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});

export default router;

