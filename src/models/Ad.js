const mongoose = require("mongoose");

const adSchema = new mongoose.Schema(
  {
    // 🔹 Common fields (all ads)
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    category: {
      type: String,
      enum: ["vehicles", "properties", "mobiles", "appliances"],
      required: true,
      index: true,
    },

    subCategory: {
      type: String,
      required: true, // car, bike, flat, mobile, fridge, etc.
      index: true,
    },

    images: {
      type: [String],
      default: [],
    },

    location: {
      city: String,
      state: String,
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["active", "sold", "expired"],
      default: "active",
      index: true,
    },

    // 🔹 Category-specific data
    details: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ad", adSchema);
