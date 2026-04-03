import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import prisma from "../lib/prisma";
import nodemailer from "nodemailer";

const router = Router();

// Create reusable transporter
// In development, uses a mock transport that logs emails
// In production, configure with real SMTP credentials via environment variables
// Can also test production email sending by setting SMTP credentials even in development
const getTransporter = () => {
  // If SMTP credentials are provided, use real SMTP (even in dev for testing)
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const config: any = {
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_PORT === "465", // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    };
    
    // Add TLS options for better compatibility
    if (process.env.SMTP_PORT !== "465") {
      config.tls = {
        rejectUnauthorized: false, // Allow self-signed certificates in development
      };
    }
    
    return nodemailer.createTransport(config);
  }
  
  // Development mode without SMTP - use mock transport that logs to console
  return nodemailer.createTransport({
    streamTransport: true,
    newline: "unix",
    buffer: true,
  });
};

// Send filing assistance email
router.post("/filing-assistance", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { message } = req.body;

    // Get user info
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get admin email for filing assistance
    const adminAddress = await prisma.adminAddress.findFirst({
      where: {
        purpose: {
          equals: "filing assistance",
          mode: "insensitive",
        },
      },
    });

    if (!adminAddress) {
      return res.status(404).json({ error: "Support email address not configured" });
    }

    // Prepare email content
    const emailSubject = `Filing Assistance Request from ${user.name || user.email}`;
    const emailBody = `
      <h2>Filing Assistance Request</h2>
      <p><strong>User Name:</strong> ${user.name || "Not provided"}</p>
      <p><strong>User Email:</strong> ${user.email}</p>
      <p><strong>User Phone:</strong> ${user.phone || "Not provided"}</p>
      <p><strong>Request Date:</strong> ${new Date().toLocaleString()}</p>
      ${message ? `<p><strong>Additional Message:</strong></p><p>${message}</p>` : ""}
      <hr>
      <p>This is an automated email from the TaxRight.io filing assistance system.</p>
    `;

    // Send email
    const mailOptions = {
      from: process.env.SMTP_FROM || `"TaxRight.io" <${process.env.SMTP_USER || "noreply@taxright.io"}>`,
      to: adminAddress.email,
      subject: emailSubject,
      html: emailBody,
      replyTo: user.email,
    };

    const transporter = getTransporter();
    
    // Log email details for debugging (both dev and production)
    console.log("=== EMAIL DETAILS ===");
    console.log("Environment:", process.env.NODE_ENV || "development");
    console.log("To:", adminAddress.email);
    console.log("From:", mailOptions.from);
    console.log("Subject:", emailSubject);
    console.log("SMTP Configured:", !!(process.env.SMTP_USER && process.env.SMTP_PASS));
    console.log("======================");
    
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`✅ Email sent successfully to ${adminAddress.email}`);
      if (info && info.messageId) {
        console.log("Message ID:", info.messageId);
      }
    } catch (emailError: any) {
      console.error("❌ Email sending failed:", emailError);
      console.error("Error details:", {
        code: emailError.code,
        command: emailError.command,
        response: emailError.response,
        responseCode: emailError.responseCode,
        message: emailError.message,
      });
      
      // In development, log the email details for debugging
      if (process.env.NODE_ENV !== "production") {
        console.log("=== EMAIL BODY (Development Mode) ===");
        console.log(emailBody);
        console.log("=====================================");
      }
      
      // In production, re-throw the error
      if (process.env.NODE_ENV === "production") {
        throw emailError;
      }
    }

    res.json({ 
      success: true,
      message: "Filing assistance request sent successfully. Our team will contact you within 24 hours.",
    });
  } catch (error) {
    console.error("Send filing assistance email error:", error);
    res.status(500).json({ error: "Failed to send filing assistance request" });
  }
});

export default router;

