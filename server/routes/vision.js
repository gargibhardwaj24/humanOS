const router = require("express").Router();
const auth = require("../middleware/auth");
const VisionPin = require("../models/VisionPin");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads", "vision");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.userId}_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|avif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype.split("/")[1]);
    if (ext || mime) return cb(null, true);
    cb(new Error("Only image files are allowed"));
  }
});

// GET all pins for user
router.get("/", auth, async (req, res) => {
  try {
    if (!req.userId) {
      console.error("[Vision GET] req.userId is missing!");
      return res.status(401).json({ error: "User ID not found" });
    }

    const pins = await VisionPin.find({ userId: req.userId }).sort({ createdAt: -1 });
    console.log(`[Vision GET] Fetched ${pins.length} pins for user ${req.userId}`);
    res.json(pins);
  } catch (err) {
    console.error("[Vision GET] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Block private/internal IP ranges to prevent SSRF
function isPrivateUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    const hostname = parsed.hostname.toLowerCase();
    
    // Block localhost and common internal hostnames
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0" || hostname === "[::1]") return true;
    
    // Block cloud metadata endpoints
    if (hostname === "169.254.169.254" || hostname === "metadata.google.internal") return true;
    
    // Block private IP ranges
    const parts = hostname.split(".").map(Number);
    if (parts.length === 4 && parts.every(p => !isNaN(p))) {
      if (parts[0] === 10) return true; // 10.0.0.0/8
      if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true; // 172.16.0.0/12
      if (parts[0] === 192 && parts[1] === 168) return true; // 192.168.0.0/16
      if (parts[0] === 127) return true; // 127.0.0.0/8
      if (parts[0] === 0) return true; // 0.0.0.0/8
    }
    
    // Only allow http/https
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return true;
    
    return false;
  } catch {
    return true;
  }
}

// Validate image buffer — check magic bytes and enforce max dimensions
function validateImageBuffer(buffer) {
  if (buffer.length < 8) return { valid: false, reason: "File too small" };
  
  // Max 10MB
  if (buffer.length > 10 * 1024 * 1024) return { valid: false, reason: "File too large (max 10MB)" };
  
  const magic = buffer.slice(0, 4).toString("hex");
  const isImage = magic.startsWith("ffd8") || // JPEG
                  magic.startsWith("8950") || // PNG
                  magic.startsWith("4749") || // GIF
                  magic.startsWith("5249") || // WEBP (RIFF)
                  magic.startsWith("0000");    // AVIF
  
  if (!isImage) return { valid: false, reason: "Not a valid image file" };
  
  // Check for excessively large dimensions (decompression bomb prevention)
  // PNG dimension check (bytes 16-23 contain width/height as big-endian uint32)
  if (magic.startsWith("8950") && buffer.length > 24) {
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    if (width > 10000 || height > 10000) {
      return { valid: false, reason: "Image dimensions too large (max 10000x10000)" };
    }
  }
  
  return { valid: true };
}

// POST create pin from URL — downloads image server-side to avoid CORS
router.post("/url", auth, async (req, res) => {
  try {
    if (!req.userId) {
      console.error("[Vision URL] req.userId is missing!");
      return res.status(401).json({ error: "User ID not found" });
    }

    const { imageUrl, caption } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "Image URL is required" });

    console.log(`[Vision URL] Downloading from: ${imageUrl}, UserId: ${req.userId}`);

    // SSRF protection — block private/internal URLs
    if (isPrivateUrl(imageUrl)) {
      return res.status(400).json({ error: "Invalid URL. Only public HTTP/HTTPS URLs are allowed." });
    }

    // Step 1: Fetch the URL (follows redirects)
    let response = await fetch(imageUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
      redirect: 'follow',
      signal: AbortSignal.timeout(15000) // 15s timeout
    });

    if (!response.ok) {
      return res.status(400).json({ error: "Could not fetch URL" });
    }

    let contentType = response.headers.get('content-type') || '';
    let finalUrl = imageUrl;

    // Step 2: If the response is HTML, extract the og:image URL
    if (contentType.includes('text/html')) {
      const html = await response.text();

      // Extract og:image from meta tags
      const ogMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
                   || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)
                   || html.match(/<meta[^>]*name=["']og:image["'][^>]*content=["']([^"']+)["']/i)
                   || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']og:image["']/i);

      if (!ogMatch || !ogMatch[1]) {
        return res.status(400).json({ error: "Could not find an image at this URL. Please paste a direct image URL (ending in .jpg, .png, etc.)" });
      }

      finalUrl = ogMatch[1];

      // SSRF check on the extracted URL too
      if (isPrivateUrl(finalUrl)) {
        return res.status(400).json({ error: "Invalid image URL found in page." });
      }

      // Download the actual image
      response = await fetch(finalUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        redirect: 'follow',
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) {
        return res.status(400).json({ error: "Could not download the image" });
      }

      contentType = response.headers.get('content-type') || '';
    }

    // Step 3: Determine file extension from content type
    let ext = '.jpg';
    if (contentType.includes('png')) ext = '.png';
    else if (contentType.includes('gif')) ext = '.gif';
    else if (contentType.includes('webp')) ext = '.webp';
    else if (contentType.includes('avif')) ext = '.avif';

    // Step 4: Save the image locally
    const filename = `${req.userId}_${Date.now()}${ext}`;
    const filePath = path.join(uploadsDir, filename);

    const buffer = Buffer.from(await response.arrayBuffer());

    // Validate the buffer is actually a safe image
    const validation = validateImageBuffer(buffer);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.reason });
    }

    fs.writeFileSync(filePath, buffer);

    const localUrl = `/uploads/vision/${filename}`;
    const count = await VisionPin.countDocuments({ userId: req.userId });
    console.log(`[Vision URL] Creating pin with imageUrl: ${localUrl}, count: ${count}`);

    const pin = await VisionPin.create({
      userId: req.userId,
      imageUrl: localUrl,
      caption: caption || "",
      order: count
    });

    console.log(`[Vision URL] Pin created successfully: ${pin._id}`);
    res.status(201).json(pin);
  } catch (err) {
    console.error("[Vision URL] Error:", err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
});

// POST create pin from file upload
router.post("/upload", auth, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    if (!req.userId) {
      console.error("[Vision Upload] req.userId is missing!");
      if (req.file && req.file.path) fs.unlinkSync(req.file.path);
      return res.status(401).json({ error: "User ID not found" });
    }

    console.log(`[Vision Upload] File: ${req.file.filename}, UserId: ${req.userId}, Size: ${req.file.size}`);

    // Validate the uploaded file's magic bytes
    const fileBuffer = fs.readFileSync(req.file.path);
    const validation = validateImageBuffer(fileBuffer);
    if (!validation.valid) {
      // Clean up the invalid file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: validation.reason });
    }

    const imageUrl = `/uploads/vision/${req.file.filename}`;
    const count = await VisionPin.countDocuments({ userId: req.userId });
    console.log(`[Vision Upload] Creating pin with imageUrl: ${imageUrl}, count: ${count}`);

    const pin = await VisionPin.create({
      userId: req.userId,
      imageUrl,
      caption: req.body.caption || "",
      order: count
    });

    console.log(`[Vision Upload] Pin created successfully: ${pin._id}`);
    res.status(201).json(pin);
  } catch (err) {
    console.error("[Vision Upload] Error:", err.message, err.stack);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      console.log(`[Vision Upload] Cleaning up file: ${req.file.path}`);
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE a pin
router.delete("/:id", auth, async (req, res) => {
  try {
    const pin = await VisionPin.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!pin) return res.status(404).json({ error: "Pin not found" });
    
    // If it was a local file, try to clean up
    if (pin.imageUrl.startsWith("/uploads/")) {
      const filePath = path.join(__dirname, "..", pin.imageUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    
    res.json({ msg: "Pin deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
