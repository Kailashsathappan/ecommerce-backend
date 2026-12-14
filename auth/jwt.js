const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      Email: user.Email,
      Role: user.Role,
    },
    process.env.JWT_SECRET,
  );
};

// Store JWT inside HTTP-only cookie
const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
};

// Clear JWT cookie during logout
const clearTokenCookie = (res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none", // using "lax" that block the different api request so we are using "none"
    path: "/",
  });
};

module.exports = {
  generateToken,
  setTokenCookie,
  clearTokenCookie,
};
