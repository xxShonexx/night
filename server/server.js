import express from "express";
import multer from "multer";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Kreiraj /uploads direktorijum ako ne postoji
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serviraj uploadovane slike kao statičene fajlove
app.use("/uploads", express.static(uploadsDir));

// Multer konfiguracija
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Koristi timestamp + random broj za jedinstveno ime
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  // Dozvoli samo JPG i PNG
  if (file.mimetype === "image/jpeg" || file.mimetype === "image/png") {
    cb(null, true);
  } else {
    cb(new Error("Samo JPG i PNG slike su dozvoljene"), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter,
});

// Upload endpoint
app.post("/api/upload", upload.array("files", 4), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "Nema fajlova za upload" });
    }

    // Generiši URL-ove za svaku sliku
    // PAZI: Zameni "localhost:3001" sa pravim domenom kada deployuješ na VPS
    const baseUrl = process.env.BASE_URL || "http://localhost:3001";
    const imageUrls = req.files.map(
      (file) => `${baseUrl}/uploads/${file.filename}`
    );

    res.json({
      success: true,
      urls: imageUrls,
      count: imageUrls.length,
    });
  } catch (err) {
    console.error("Upload greška:", err);
    res.status(500).json({ error: err.message });
  }
});

// Delete endpoint - accepts JSON { urls: ["http://.../uploads/filename.jpg", ...] }
app.post("/api/delete", express.json(), (req, res) => {
  try {
    const { urls } = req.body;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: "Nema URL-ova za brisanje" });
    }

    const deleted = [];
    const failed = [];

    urls.forEach((u) => {
      try {
        // Extract filename from URL
        const filename = path.basename(u.toString());
        const filePath = path.join(uploadsDir, filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          deleted.push(filename);
        } else {
          failed.push({ filename, reason: 'not_found' });
        }
      } catch (err) {
        failed.push({ url: u, reason: err.message });
      }
    });

    res.json({ success: true, deleted, failed });
  } catch (err) {
    console.error("Delete greška:", err);
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Kreni server
app.listen(PORT, () => {
  console.log(`🚀 Server pokrenut na http://localhost:${PORT}`);
  console.log(`📁 Uploads folder: ${uploadsDir}`);
  console.log(`🌐 Slike dostupne na http://localhost:${PORT}/uploads`);
});
