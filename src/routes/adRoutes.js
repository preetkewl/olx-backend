const express = require("express");
const { createAd } = require("../controllers/adController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create ad (protected)
router.post("/", protect, createAd);

module.exports = router;
