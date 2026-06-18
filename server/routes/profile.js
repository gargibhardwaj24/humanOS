const express = require("express");
const router = express.Router();
const User = require("../models/user");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/", auth, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string") return res.status(400).json({ error: "Invalid name" });
      updates.name = name.trim().slice(0, 100);
    }

    if (avatar !== undefined) {
      if (typeof avatar !== "string") return res.status(400).json({ error: "Invalid avatar" });
      // Allow: empty (clear avatar), https URLs (Google CDN), or base64 data URLs
      // (which the Profile crop UI produces). The express.json 1mb body limit
      // caps how big a data URL can be in practice.
      if (avatar === "") {
        updates.avatar = "";
      } else if (avatar.startsWith("https://")) {
        updates.avatar = avatar.slice(0, 500);
      } else if (avatar.startsWith("data:image/")) {
        updates.avatar = avatar;
      } else {
        return res.status(400).json({ error: "Avatar must be an HTTPS URL or image data URL" });
      }
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

module.exports = router;
