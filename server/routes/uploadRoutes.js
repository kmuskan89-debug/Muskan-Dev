const express = require("express");
const router = express.Router();
const { uploadImage, getUploadedImage } = require("../controllers/uploadController");
const { requireAuth } = require("../middleware/auth");

// Public image serving
router.get("/:id", getUploadedImage);

// Protected (Admin only)
router.post("/", requireAuth, uploadImage);

module.exports = router;
