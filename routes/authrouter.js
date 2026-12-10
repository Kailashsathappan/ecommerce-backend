// Import Express
const express = require("express");
const router = express.Router();
// Importing user model
const users = require("../schema/userschema");
// Importing the bcrypt module for password hashing
const bcrypt = require("bcrypt");
//Importing the jwt file for generating and managing JWT tokens
const {
  generateToken,
  setTokenCookie,
  clearTokenCookie,
} = require("../auth/jwt");

// signup API (creating the user first)
router.post("/signup", async (req, res) => {
  try {
    const crtuser = {
      Name: req.body.NAME,
      Email: req.body.EMAIL,
      Phone: req.body.PHONE,
      Password: req.body.PASSWORD,
      Role: req.body.ROLE,
    };

    // Check whether username or email already exists
    const existinguser = await users.findOne({
      $or: [
        { Email: { $regex: `^${crtuser.Email}$`, $options: "i" } },
        { Phone: crtuser.Phone },
      ],
    });
    if (existinguser) {
      if (existinguser.Email?.toLowerCase() === crtuser.Email?.toLowerCase()) {
        return res.status(409).json({
          message: "Email already exists",
          code: "USER_EMAIL_EXIST",
        });
      }
      if (String(existinguser.Phone) === String(crtuser.Phone)) {
        return res.status(409).json({
          message: "Phone number already exists",
          code: "USER_PHONE_EXIST",
        });
      }
    }

    // hashing the password using bcrypt
    // Before creating the user, hash the password using bcrypt
    const hashedpassword = await bcrypt.hash(crtuser.Password, 10);
    crtuser.Password = hashedpassword;
    // creating the user in the database
    await users.create(crtuser);
    res.status(201).json({
      message: "User Created Successfully",
      code: "USER_CREATED_SUCCESSFULLY",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Failed to Create User",
      code: "FAILED_TO_CREATE_USER",
    });
  }
});

// LOGIN API
router.post("/login", async (req, res) => {
  try {
    const loguser = {
      Email: req.body.EMAIL,
      Password: req.body.PASSWORD,
    };

    const existinguser = await users.findOne({
      Email: { $regex: `^${loguser.Email}$`, $options: "i" },
    });

    if (!existinguser) {
      return res.status(404).json({
        message: "User Not Exist",
        code: "USER_NOT_EXIST",
      });
    }

    // Compare password using bcrypt
    const match = await bcrypt.compare(loguser.Password, existinguser.Password);

    if (!match) {
      return res.status(401).json({
        message: "Invalid Password",
        code: "INVALID_PASSWORD",
      });
    }

    // Generate JWT token
    const token = generateToken(existinguser);

    // Store JWT in HTTP-only cookie
    setTokenCookie(res, token);

    return res.status(200).json({
      message: "Login Successfully Done",
      code: "LOGIN_DONE",
      Role: existinguser.Role,
      Email: existinguser.Email,
    });
  } catch (error) {
    console.log("Login error:", error);
    console.log("Status:", error.response?.status);
    console.log("Backend response:", error.response?.data);

    alert(error.response?.data?.message || "Login Failed");
  }
});

// LOGOUT API
router.post("/logout", (req, res) => {
  clearTokenCookie(res);

  return res.status(200).json({
    message: "Logout Successfully",
    code: "LOGOUT_SUCCESS",
  });
});

// Export router
module.exports = router;
