import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const uploads = await prisma.upload.findMany({
      where: { userId: req.userId },
      orderBy: { uploadDate: "desc" },
    });
    res.json({ uploads });
  } catch (error) {
    console.error("Get uploads error:", error);
    res.status(500).json({ error: "Failed to get uploads" });
  }
});

router.post("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { fileName, fileType } = req.body;

    const upload = await prisma.upload.create({
      data: {
        userId: req.userId!,
        fileName,
        fileType,
      },
    });

    res.status(201).json({ upload });
  } catch (error) {
    console.error("Create upload error:", error);
    res.status(500).json({ error: "Failed to create upload" });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const upload = await prisma.upload.deleteMany({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (upload.count === 0) {
      return res.status(404).json({ error: "Upload not found" });
    }

    res.json({ message: "Upload deleted" });
  } catch (error) {
    console.error("Delete upload error:", error);
    res.status(500).json({ error: "Failed to delete upload" });
  }
});

export default router;

