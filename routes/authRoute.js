const express = require("express");
const {
  registerController,
  loginController,
  loginByPhoneController,
} = require("../controllers/authController");
const router = express.Router();

// REGISTER || POST
router.post("/register", registerController);

// LOGIN BY EMAIL || POST
router.post("/login", loginController);

// LOGIN BY PHONE || POST
router.post("/login-phone", loginByPhoneController);

module.exports = router;