import { Request, Response, NextFunction } from "express";
import { validateSession } from "../lib/auth";

export interface AuthRequest extends Request {
  userId?: string;
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const token = authHeader.substring(7);
    const session = await validateSession(token);

    if (!session) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    req.userId = session.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: "Authentication failed" });
  }
}

