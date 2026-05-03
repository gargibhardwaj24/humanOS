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
    const pins = await VisionPin.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(pins);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create pin from URL — downloads image server-side to avoid CORS
router.post("/url", auth, async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "Image URL is required" });

    // Step 1: Fetch the URL (follows redirects)
    let response = await fetch(imageUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
      redirect: 'follow'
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
      
      // Download the actual image
      response = await fetch(finalUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        redirect: 'follow'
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
    
    // Validate it's actually an image (check magic bytes)
    const magic = buffer.slice(0, 4).toString('hex');
    const isImage = magic.startsWith('ffd8') || // JPEG
                    magic.startsWith('8950') || // PNG
                    magic.startsWith('4749') || // GIF
                    magic.startsWith('5249') || // WEBP (RIFF)
                    magic.startsWith('0000');    // AVIF
    
    if (!isImage) {
      return res.status(400).json({ error: "The downloaded file is not a valid image" });
    }

    fs.writeFileSync(filePath, buffer);

    const localUrl = `/uploads/vision/${filename}`;
    const count = await VisionPin.countDocuments({ userId: req.userId });
    const pin = await VisionPin.create({
      userId: req.userId,
      imageUrl: localUrl,
      caption: caption || "",
      order: count
    });
    res.status(201).json(pin);
  } catch (err) {
    console.error("Vision URL download error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST create pin from file upload
router.post("/upload", auth, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const imageUrl = `/uploads/vision/${req.file.filename}`;
    const count = await VisionPin.countDocuments({ userId: req.userId });
    const pin = await VisionPin.create({
      userId: req.userId,
      imageUrl,
      caption: req.body.caption || "",
      order: count
    });
    res.status(201).json(pin);
  } catch (err) {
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
