const Ad = require("../models/Ad");
const { validateAdDetails } = require("../validators/adValidators");

// POST /api/ads
exports.createAd = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      category,
      subCategory,
      images,
      location,
      details,
    } = req.body;

    // 🔹 Basic validation
    if (
      !title ||
      !description ||
      price === undefined ||
      !category ||
      !subCategory ||
      !details
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 🔹 Category-wise validation
    const validationError = validateAdDetails(
      category,
      subCategory,
      details
    );

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    // 🔹 Create ad
    const ad = await Ad.create({
      title,
      description,
      price,
      category,
      subCategory,
      images: images || [],
      location,
      details,
      postedBy: req.user.id, // from auth middleware
    });

    res.status(201).json({
      message: "Ad created successfully",
      ad,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create ad" });
  }
};
