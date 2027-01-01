const mongoose = require("mongoose");

const uploadedImageSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ["image/png", "image/jpeg", "image/webp", "image/gif"],
    },
    size: {
      type: Number,
      required: true,
      min: 1,
    },
    data: {
      type: Buffer,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("UploadedImage", uploadedImageSchema);
