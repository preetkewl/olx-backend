const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    refreshTokenHash: {
      type: String,
      required: false,
    },

    deviceId: {
      type: String,
      required: true,
    },

    deviceName: {
      type: String,
      default: "Unknown device",
    },

    platform: {
      type: String,
      enum: ["android", "ios", "web"],
      required: true,
    },

    fcmToken: {
      type: String,
      default: null,
    },

    ipAddress: {
      type: String,
    },

    userAgent: {
      type: String,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// useful indexes
sessionSchema.index({ userId: 1 });
sessionSchema.index({ expiresAt: 1 });
sessionSchema.index({ deviceId: 1 });

module.exports = mongoose.model("Session", sessionSchema);
