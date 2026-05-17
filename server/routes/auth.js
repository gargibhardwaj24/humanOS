const router = require("express").Router();
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { sendOTP } = require("../utils/mailer");
const rateLimit = require("express-rate-limit");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Safe error helper — hides internal details in production
const safeError = (e) => process.env.NODE_ENV === "production" ? "Internal server error" : (e.message || "Internal server error");

// Rate limiters for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per window
  message: { error: "Too many attempts. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per window (for password reset)
  message: { error: "Too many attempts. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const generateTokens = async (user, res) => {
  const accessToken = jwt.sign(
    { id: user._id, type: "access" },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
  const refreshToken = jwt.sign(
    { id: user._id, type: "refresh" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  user.refreshToken = refreshToken;
  await user.save();

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.json({ token: accessToken });
};

router.post("/google", authLimiter, async (req, res) => {
  try {
    const { token, type } = req.body;
    let email, payload;

    if (type === "access_token") {
      const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch user info from Google");
      payload = await response.json();
      email = payload.email;
    } else {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
      email = payload.email;
    }

    let user = await User.findOne({ email });
    const authName = payload.given_name || payload.name || email.split("@")[0];
    const authAvatar = payload.picture || "";

    if (!user) {
      // Generate a cryptographically random password that nobody can guess
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const hash = await bcrypt.hash(randomPassword, 10);
      user = await User.create({ 
        email, 
        password: hash,
        name: authName,
        avatar: authAvatar,
        isVerified: true
      });
    } else {
      // Only seed name/avatar from Google when the user hasn't set their own.
      // Otherwise every re-login would wipe out edits the user made on the
      // profile page.
      if (!user.name) user.name = authName;
      if (!user.avatar && authAvatar) user.avatar = authAvatar;
      user.isVerified = true;
      await user.save();
    }

    await generateTokens(user, res);
  } catch (e) {
    console.error("Google auth error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

router.post("/signup", authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Password strength validation
    if (!password || password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long." });
    }

    let user = await User.findOne({ email });
    if (user) {
      if (user.isVerified) {
        return res.status(400).json({ error: "Email already registered." });
      }
      // If unverified, reuse the account for new OTP
    }

    const hash = await bcrypt.hash(password, 10);
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

    if (user) {
      user.password = hash;
      user.name = name || user.name;
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();
    } else {
      user = await User.create({
        email,
        password: hash,
        name: name || "",
        isVerified: true, // OTP PAUSED
        otp: null,
        otpExpiry: null
      });
    }

    // OTP SYSTEM PAUSED
    // await sendOTP(email, otp, "verification");
    // res.json({ msg: "OTP sent to email. Please verify." });
    
    res.json({ msg: "User created seamlessly." });
  } catch (e) {
    console.error("Signup error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

router.post("/verify-signup", authLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ error: "User not found." });
    
    if (user.isVerified) return res.status(400).json({ error: "User already verified." });

    if (user.otp !== otp.trim() || user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP." });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    await generateTokens(user, res);
  } catch(e) {
    console.error("Verify-signup error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found." });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Wrong password." });

    // OTP verification paused bypass
    // if (!user.isVerified) {
    //   const otp = generateOTP();
    //   user.otp = otp;
    //   user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    //   await user.save();
    //   await sendOTP(email, otp, "verification");
    //   return res.status(403).json({ error: "Email not verified. A new code has been sent.", requireVerification: true });
    // }

    await generateTokens(user, res);
  } catch (e) {
    console.error("Login error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: "No refresh token" });

    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err) return res.status(401).json({ error: "Invalid refresh token" });
      
      // Verify this is actually a refresh token, not an access token
      if (decoded.type !== "refresh") {
        return res.status(401).json({ error: "Invalid token type" });
      }

      try {
        const user = await User.findById(decoded.id);
        if (!user || user.refreshToken !== refreshToken) {
          return res.status(401).json({ error: "Invalid session" });
        }

        await generateTokens(user, res);
      } catch (innerErr) {
        console.error("Database error during token refresh:", innerErr);
        res.status(500).json({ error: "Internal server error during refresh" });
      }
    });
  } catch (e) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", async (req, res) => {
  try {
    // Invalidate refresh token in DB if we can identify the user
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        if (decoded && decoded.id) {
          await User.findByIdAndUpdate(decoded.id, { refreshToken: null });
        }
      } catch {
        // Token may be expired or invalid — that's fine, just clear the cookie
      }
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    });
    res.json({ msg: "Logged out" });
  } catch(e) {
    console.error("Logout error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

router.post("/forgot-password", strictLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(400).json({ error: "Account not found." });
    }

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    
    const emailSent = await sendOTP(email, otp, "password reset");
    if (!emailSent) return res.status(500).json({ error: "Failed to send reset email. Ensure the testing email is registered in Resend sandbox." });
    
    res.json({ msg: "OTP sent to your email." });
  } catch (e) {
    console.error("Forgot-password error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

router.post("/reset-password", strictLimiter, async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Password strength validation
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long." });
    }

    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ error: "User not found." });
    
    if (user.otp !== otp.trim() || user.otpExpiry < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP." });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    res.json({ msg: "Password successfully reset." });
  } catch (e) {
    console.error("Reset-password error:", e.message);
    res.status(500).json({ error: safeError(e) });
  }
});

module.exports = router;