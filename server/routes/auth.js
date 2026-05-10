const router = require("express").Router();
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { sendOTP } = require("../utils/mailer");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const generateTokens = async (user, res) => {
  const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

  user.refreshToken = refreshToken;
  await user.save();

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.json({ token: accessToken });
};

router.post("/google", async (req, res) => {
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
      user = await User.create({ 
        email, 
        password: "google",
        name: authName,
        avatar: authAvatar,
        isVerified: true
      });
    } else {
      user.name = authName;
      if (authAvatar) user.avatar = authAvatar;
      user.isVerified = true;
      await user.save();
    }

    await generateTokens(user, res);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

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
    res.status(500).json({ error: e.message });
  }
});

router.post("/verify-signup", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ error: "User not found." });
    
    // Check if google sets a generic hash, standard auth assumes unverified users are pending here...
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
    res.status(500).json({ error: e.message });
  }
});

router.post("/login", async (req, res) => {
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
    res.status(500).json({ error: e.message });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: "No refresh token" });

    jwt.verify(refreshToken, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) return res.status(401).json({ error: "Invalid refresh token" });
      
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
    res.clearCookie("refreshToken");
    // (Optional: remove token from DB too, if tracking it per session)
    res.json({ msg: "Logged out" });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      // Don't leak whether user exists typically, but for simplicity we can return an error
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
    res.status(500).json({ error: e.message });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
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
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;