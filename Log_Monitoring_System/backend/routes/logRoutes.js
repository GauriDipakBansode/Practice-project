const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");

// storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// file filter
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".log", ".txt", ".json"];

    if (allowedExtensions.some(ext => file.originalname.endsWith(ext))) {
      cb(null, true);
    } else {
      cb(new Error("Only .log, .txt, .json files allowed"));
    }
  }
});

// severity function
function getSeverity(level) {
  if (level === "ERROR") return "HIGH";
  if (level === "WARN") return "MEDIUM";
  if (level === "INFO") return "LOW";
  return "UNKNOWN";
}

// upload + read + parse
router.post("/upload", upload.any(), (req, res) => {
  const file = req.files[0];

  if (!file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  fs.readFile(file.path, "utf8", (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Error reading file" });
    }

    const lines = data.split("\n");

    const parsedLogs = lines
      .filter(line => line.trim() !== "")
      .map(line => {
        // Case 1: timestamp format
        if (line.includes(" ")) {
          const parts = line.split(" ");

          const level = parts[2];

          return {
            timestamp: parts[0] + " " + parts[1],
            level: level,
            message: parts.slice(3).join(" "),
            severity: getSeverity(level)
          };
        }

        // Case 2: simple format (ERROR: message)
        const parts = line.split(":");
        const level = parts[0]?.trim();
        const message = parts[1]?.trim();

        return {
          timestamp: new Date().toISOString(),
          level,
          message,
          severity: getSeverity(level)
        };
      });

    console.log(parsedLogs);

    res.json({
      message: "File uploaded & parsed successfully",
      totalLogs: parsedLogs.length,
      logs: parsedLogs.slice(0, 10)
    });
  });
});

module.exports = router;