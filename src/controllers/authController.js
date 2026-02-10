const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const User = require("../models/User");
const Session = require("../models/Session");

// helper
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

/**
 * LOGIN
 */
exports.login = async (req, res) => {
  console.log("🔥 NEW LOGIN CONTROLLER HIT");
  try {
    const {
      email,
      password,
      deviceId,
      deviceName,
      platform,
      fcmToken,
    } = req.body;

    if (!email || !password || !deviceId || !platform) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const session = await Session.create({
      userId: user._id,
      deviceId,
      deviceName,
      platform,
      fcmToken: fcmToken || null,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
    });

    const accessToken = jwt.sign(
      {
        userId: user._id,
        sessionId: session._id,
        type: "access",
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "7d" }
    );

    const refreshToken = jwt.sign(
      {
        userId: user._id,
        sessionId: session._id,
        type: "refresh",
      },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "90d" }
    );

    session.refreshTokenHash = hashToken(refreshToken);
    await session.save();

    return res.json({
      accessToken,
      refreshToken,
      sessionId: session._id,
      user: {
        id: user._id,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * REFRESH TOKEN
 */
exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token required" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    if (decoded.type !== "refresh") {
      return res.status(401).json({ message: "Invalid token type" });
    }

    const session = await Session.findById(decoded.sessionId);
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ message: "Session expired" });
    }

    if (hashToken(refreshToken) !== session.refreshTokenHash) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = jwt.sign(
      {
        userId: decoded.userId,
        sessionId: session._id,
        type: "access",
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "7d" }
    );

    const newRefreshToken = jwt.sign(
      {
        userId: decoded.userId,
        sessionId: session._id,
        type: "refresh",
      },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "90d" }
    );

    session.refreshTokenHash = hashToken(newRefreshToken);
    session.lastUsedAt = new Date();
    await session.save();

    return res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired refresh token" });
  }
};

/**
 * LOGOUT (current device)
 */
exports.logout = async (req, res) => {
  await Session.findByIdAndDelete(req.user.sessionId);
  return res.json({ message: "Logged out successfully" });
};

/**
 * LOGOUT ALL DEVICES
 */
exports.logoutAll = async (req, res) => {
  await Session.deleteMany({ userId: req.user.userId });
  return res.json({ message: "Logged out from all devices" });
};

/**
 * UPDATE FCM TOKEN
 */
exports.updateFcmToken = async (req, res) => {
  const { fcmToken } = req.body;

  if (!fcmToken) {
    return res.status(400).json({ message: "FCM token required" });
  }

  const session = await Session.findByIdAndUpdate(
    req.user.sessionId,
    {
      fcmToken,
      lastUsedAt: new Date(),
    },
    { new: true }
  );

  if (!session) {
    return res.status(401).json({
      message: "Session expired or logged out",
    });
  }

  return res.json({ message: "FCM token updated" });
};

/**
 * REGISTER
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
