
import "dotenv/config";

import {
  verifyEmailConnection,
  sendEmail,
} from "../utils/emailService.js";

const testEmail = async () => {
  try {
    console.log("Checking Gmail SMTP connection...");

    const connected = await verifyEmailConnection();

    if (!connected) {
      console.log("Please check your SMTP configuration.");
      process.exitCode = 1;
      return;
    }

    console.log("Sending test email...");

    await sendEmail({
      to: process.env.SMTP_USER,
      subject: "PackGo SMTP Test",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #075b43;">Welcome to PackGo!</h2>

          <p>Your Gmail SMTP connection is working successfully.</p>

          <p>We will use this service for account verification
          and password reset emails.</p>

          <p>Happy Travelling!</p>
          <strong>PackGo Team</strong>
        </div>
      `,
    });

    console.log("TEST COMPLETED SUCCESSFULLY!");
  } catch (error) {
    console.error("TEST FAILED:", error.message);
    process.exitCode = 1;
  }
};

testEmail();
