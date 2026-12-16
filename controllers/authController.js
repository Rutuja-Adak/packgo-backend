
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { sendEmail } from "../utils/emailService.js";
import jwt from "jsonwebtoken";

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 50 characters.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // 2. Check existing account
    let user = await User.findOne({ email: cleanEmail });

    if (user && user.isEmailVerified) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please log in.",
      });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 4. Generate secure verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    const verificationTokenHash = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    const verificationTokenExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    // 5. Create or update unverified account
    if (!user) {
      user = new User({
        name: cleanName,
        email: cleanEmail,
        password: hashedPassword,
      });
    } else {
      // Allow an unverified user to register again
      user.name = cleanName;
      user.password = hashedPassword;
    }

    user.isEmailVerified = false;
    user.verificationTokenHash = verificationTokenHash;
    user.verificationTokenExpires = verificationTokenExpires;

    await user.save();

    // 6. Create verification URL
    const verificationUrl =
      `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

    // 7. Send verification email
    await sendEmail({
      to: cleanEmail,
      subject: "Verify your PackGo account",
      html: `
        <div style="
          max-width: 560px;
          margin: auto;
          padding: 30px;
          font-family: Arial, sans-serif;
          color: #28251f;
          background: #f8f7f3;
          border-radius: 12px;
        ">
          <h1 style="color: #075b43;">Welcome to PackGo!</h1>

          <p>Hello ${escapeHtml(cleanName)},</p>

          <p>
            Thank you for joining PackGo.
            Please verify your email address to activate your account.
          </p>

          <a
            href="${verificationUrl}"
            style="
              display: inline-block;
              padding: 14px 24px;
              background: #075b43;
              color: white;
              text-decoration: none;
              border-radius: 6px;
              font-weight: bold;
            "
          >
            Verify My Email
          </a>

          <p style="margin-top: 24px; font-size: 13px; color: #777;">
            This verification link expires in 15 minutes.
          </p>

          <p style="font-size: 13px; color: #777;">
            If you did not create this account, you can ignore this email.
          </p>

          <strong>PackGo Team</strong>
        </div>
      `,
    });

    return res.status(201).json({
      success: true,
      message:
        "Registration successful! Please check your email to verify your account.",
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// Escape user-provided name before placing it in email HTML
const escapeHtml = (value) => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is missing.",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      verificationTokenHash: tokenHash,
      verificationTokenExpires: { $gt: new Date() },
    }).select("+verificationTokenHash +verificationTokenExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Verification link is invalid or expired.",
      });
    }

    user.isEmailVerified = true;
    user.verificationTokenHash = null;
    user.verificationTokenExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Your email has been verified successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Email verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Email verification failed.",
    });
  }
};

// =====================================
// FORGOT PASSWORD
// =====================================

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email address.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
      isEmailVerified: true,
      isActive: { $ne: false },
    });

    // Always return the same message to avoid revealing
    // whether an email address has an account.
    const successMessage =
      "If an account exists with this email, a password reset link has been sent.";

    if (!user) {
      return res.status(200).json({
        success: true,
        message: successMessage,
      });
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token in MongoDB
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires in 15 minutes
    user.passwordResetTokenHash = resetTokenHash;
    user.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    // Create frontend reset URL
    const resetUrl =
      `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    await sendEmail({
      to: cleanEmail,
      subject: "Reset your PackGo password",
      html: `
        <div style="
          max-width: 560px;
          margin: auto;
          padding: 30px;
          font-family: Arial, sans-serif;
          color: #28251f;
          background: #f8f7f3;
          border-radius: 12px;
        ">
          <h1 style="color: #075b43;">
            Password Reset
          </h1>

          <p>Hello ${escapeHtml(user.name)},</p>

          <p>
            We received a request to reset your PackGo account password.
          </p>

          <a
            href="${resetUrl}"
            style="
              display: inline-block;
              padding: 14px 24px;
              background: #075b43;
              color: white;
              text-decoration: none;
              border-radius: 6px;
              font-weight: bold;
            "
          >
            Reset My Password
          </a>

          <p style="margin-top: 24px; font-size: 13px; color: #777;">
            This link expires in 15 minutes and can only be used once.
          </p>

          <p style="font-size: 13px; color: #777;">
            If you did not request a password reset, please ignore this email.
          </p>

          <strong>PackGo Team</strong>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: successMessage,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again.",
    });
  }
};


// =====================================
// RESET PASSWORD
// =====================================

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // Hash the received token
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find account with a valid, unexpired token
    const user = await User.findOne({
      passwordResetTokenHash: resetTokenHash,
      passwordResetExpires: { $gt: new Date() },
      isEmailVerified: true,
    }).select("+passwordResetTokenHash +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset link is invalid or expired. Please request a new one.",
      });
    }

    // Hash the new password
    user.password = await bcrypt.hash(password, 12);

    // Clear token so it cannot be reused
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password. Please try again.",
    });
  }
};


const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 2. Find user and include password
    const user = await User.findOne({
      email: cleanEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 3. Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 4. Check account status
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact support.",
      });
    }

    // 5. Check email verification
    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    // 6. Generate JWT
    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      }
    );

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};


const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isEmailVerified: req.user.isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user information.",
    });
  }
};


export { registerUser, verifyEmail, loginUser, getMe, forgotPassword,resetPassword, };
