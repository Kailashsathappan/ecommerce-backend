const jwt = require("jsonwebtoken");

// Verify whether the user is logged in
const verifyToken = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// Verify whether the logged-in user is an admin
const verifyAdmin = (req, res, next) => {
  if (req.user.Role !== "admin") {
    return res.status(403).json({
      message: "Admin access only",
    });
  }

  next();
};

module.exports = {
  verifyToken,
  verifyAdmin,
};
