import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";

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

router.get("/profile", authenticate, async (req: AuthRequest, res: Response) => {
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
        profile: {
          select: {
            id: true,
            address: true,
            city: true,
            state: true,
            country: true,
            profilePicture: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        userType: user.userType,
        tin: user.tin,
      },
      profile: user.profile || null 
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: "Failed to get profile" });
  }
});

router.put("/profile", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, address, city, state, country, userType, tin, profilePicture } = req.body;

    // Build update data object, only including provided fields
    const userUpdateData: any = {};
    if (name !== undefined) userUpdateData.name = name;
    if (phone !== undefined) userUpdateData.phone = phone;
    if (userType !== undefined) userUpdateData.userType = normalizeUserType(userType);
    if (tin !== undefined) userUpdateData.tin = tin;

    const profileUpdateData: any = {};
    if (address !== undefined) profileUpdateData.address = address;
    if (city !== undefined) profileUpdateData.city = city;
    if (state !== undefined) profileUpdateData.state = state;
    if (country !== undefined) profileUpdateData.country = country;
    if (profilePicture !== undefined) profileUpdateData.profilePicture = profilePicture;

    // Update user
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: userUpdateData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        userType: true,
        tin: true,
      },
    });

    // Update or create profile
    let profile = await prisma.profile.findUnique({
      where: { userId: req.userId },
    });

    if (profile) {
      profile = await prisma.profile.update({
        where: { userId: req.userId },
        data: profileUpdateData,
        select: {
          id: true,
          address: true,
          city: true,
          state: true,
          country: true,
          profilePicture: true,
        },
      });
    } else if (Object.keys(profileUpdateData).length > 0 || Object.keys(userUpdateData).length > 0) {
      // Create profile even if only user data was updated, to ensure profile exists
      profile = await prisma.profile.create({
        data: {
          userId: req.userId,
          ...profileUpdateData,
        },
        select: {
          id: true,
          address: true,
          city: true,
          state: true,
          country: true,
          profilePicture: true,
        },
      });
    }

    res.json({ user, profile: profile || null });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;

