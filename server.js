const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Helper: is string a valid number? ────────────────────────────────────────
const isNumber = (val) => !isNaN(val) && val.trim() !== "";

// ─── POST /bfhl ───────────────────────────────────────────────────────────────
app.post("/bfhl", (req, res) => {
  const { data, file_b64 } = req.body;

  // Validate input
  if (!data || !Array.isArray(data)) {
    return res.status(400).json({
      is_success: false,
      error: "Invalid input. 'data' must be a non-empty array.",
    });
  }

  try {
    const numbers = [];
    const alphabets = [];
    const specialChars = [];

    data.forEach((item) => {
      const str = String(item);
      if (isNumber(str)) {
        numbers.push(str);
      } else if (/^[a-zA-Z]$/.test(str)) {
        alphabets.push(str);
      } else {
        specialChars.push(str);
      }
    });

    // Find highest lowercase alphabet
    const lowercaseAlphabets = alphabets.filter((c) => c === c.toLowerCase());
    const highestLowercase =
      lowercaseAlphabets.length > 0
        ? [lowercaseAlphabets.sort().reverse()[0]]
        : [];

    // Sum of numbers
    const sumOfNumbers = numbers.reduce((acc, n) => acc + Number(n), 0);

    // File handling (base64)
    let fileValid = false;
    let fileMimeType = null;
    let fileSizeKb = null;

    if (file_b64) {
      try {
        const buffer = Buffer.from(file_b64, "base64");
        fileSizeKb = (buffer.length / 1024).toFixed(2);

        // Detect MIME from magic bytes
        if (buffer[0] === 0xff && buffer[1] === 0xd8) {
          fileMimeType = "image/jpeg";
        } else if (
          buffer[0] === 0x89 &&
          buffer[1] === 0x50 &&
          buffer[2] === 0x4e &&
          buffer[3] === 0x47
        ) {
          fileMimeType = "image/png";
        } else if (buffer[0] === 0x25 && buffer[1] === 0x50) {
          fileMimeType = "application/pdf";
        } else {
          fileMimeType = "application/octet-stream";
        }

        fileValid = true;
      } catch {
        fileValid = false;
      }
    }

    return res.status(200).json({
      is_success: true,
      user_id: "john_doe_17091999",
      email: "john@example.com",
      roll_number: "CH2021001",
      numbers,
      alphabets,
      highest_lowercase_alphabet: highestLowercase,
      special_characters: specialChars,
      sum_of_numbers: sumOfNumbers,
      file_valid: fileValid,
      file_mime_type: fileMimeType,
      file_size_kb: fileSizeKb,
    });
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      error: "Internal server error: " + err.message,
    });
  }
});

// ─── GET /bfhl (operation code) ───────────────────────────────────────────────
app.get("/bfhl", (req, res) => {
  return res.status(200).json({ operation_code: 1 });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "BFHL API is running 🚀", version: "1.0.0" });
});

app.listen(PORT, () => {
  console.log(`✅ BFHL Server running on port ${PORT}`);
});
