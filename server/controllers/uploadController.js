const mongoose = require("mongoose");
const UploadedImage = require("../models/UploadedImage");

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB decoded limit
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const DATA_URL_REGEX = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/;

// Verify actual file signature (magic bytes) so non-image payloads cannot spoof MIME headers
function matchesImageSignature(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;

  switch (mimeType) {
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/gif": {
      const header = buffer.subarray(0, 6).toString("ascii");
      return header === "GIF87a" || header === "GIF89a";
    }
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    default:
      return false;
  }
}

// POST /api/uploads - Admin only
const uploadImage = async (req, res, next) => {
  try {
    const { dataUrl, originalName } = req.body || {};

    if (typeof dataUrl !== "string" || !dataUrl.trim()) {
      return res.status(400).json({
        success: false,
        message: "Image data is required.",
      });
    }

    const match = dataUrl.trim().match(DATA_URL_REGEX);
    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Invalid image format. Allowed types: PNG, JPEG, WebP, GIF.",
      });
    }

    const rawMime = match[1].toLowerCase();
    const mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
    if (!ALLOWED_TYPES.has(mimeType)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported image type. Allowed types: PNG, JPEG, WebP, GIF.",
      });
    }

    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, "base64");

    if (!buffer.length) {
      return res.status(400).json({
        success: false,
        message: "Uploaded image file is empty.",
      });
    }

    if (buffer.length > MAX_IMAGE_BYTES) {
      return res.status(400).json({
        success: false,
        message: "Image is too large. Please upload an image under 2 MB.",
      });
    }

    if (!matchesImageSignature(buffer, mimeType)) {
      return res.status(400).json({
        success: false,
        message: "File contents do not match a valid PNG, JPEG, WebP, or GIF image.",
      });
    }

    const safeName =
      typeof originalName === "string" ? originalName.trim().slice(0, 200) : "";

    const saved = await UploadedImage.create({
      originalName: safeName,
      mimeType,
      size: buffer.length,
      data: buffer,
    });

    const host = req.get("host");
    const url = `${req.protocol}://${host}/api/uploads/${saved._id}`;

    return res.status(201).json({
      success: true,
      message: "Cover image uploaded successfully.",
      data: {
        id: saved._id,
        url,
        mimeType: saved.mimeType,
        size: saved.size,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/uploads/:id - Public image delivery
const getUploadedImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    const image = await UploadedImage.findById(id).select("mimeType data size");
    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found.",
      });
    }

    res.setHeader("Content-Type", image.mimeType);
    res.setHeader("Content-Length", String(image.data.length));
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.status(200).send(image.data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadImage,
  getUploadedImage,
  matchesImageSignature,
  MAX_IMAGE_BYTES,
};
