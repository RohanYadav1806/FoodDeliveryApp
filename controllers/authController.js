const userModel = require("../models/usermodel");
const bcrypt = require("bcryptjs");
const JWT = require("jsonwebtoken");

// REGISTER
const registerController = async (req, res) => {
  try {
    const { userName, email, password, phone, address } = req.body;
    //validation
    if (!userName || !email || !password || !address || !phone) {
      return res.status(400).send({
        success: false,
        message: "Please Provide All Fields",
      });
    }

    // Validate phone
    const phoneClean = phone.replace(/[^0-9]/g, "");
    if (phoneClean.length < 10) {
      return res.status(400).send({
        success: false,
        message: "Please provide a valid 10-digit phone number",
      });
    }

    // check user by email
    const existingEmail = await userModel.findOne({ email });
    if (existingEmail) {
      return res.status(400).send({
        success: false,
        message: "Email Already Registered. Please Login",
      });
    }

    // check user by phone
    const existingPhone = await userModel.findOne({ phone: phoneClean });
    if (existingPhone) {
      return res.status(400).send({
        success: false,
        message: "Phone number already registered. Please Login",
      });
    }

    //hashing password
    var salt = bcrypt.genSaltSync(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    //create new user
    const user = await userModel.create({
      userName,
      email,
      password: hashedPassword,
      address,
      phone: phoneClean,
    });

    // Generate token immediately
    const token = JWT.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    user.password = undefined;

    res.status(201).send({
      success: true,
      message: "Successfully Registered",
      token,
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error In Register API",
      error: error.message,
    });
  }
};

// LOGIN BY EMAIL
const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;
    //validation
    if (!email || !password) {
      return res.status(400).send({
        success: false,
        message: "Please Provide Email and Password",
      });
    }
    //check user
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User Not Found",
      });
    }
    //check user password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).send({
        success: false,
        message: "Invalid Credentials",
      });
    }
    // token
    const token = JWT.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    user.password = undefined;
    res.status(200).send({
      success: true,
      message: "Login Successfully",
      token,
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Login API",
      error: error.message,
    });
  }
};

// LOGIN BY PHONE NUMBER
const loginByPhoneController = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).send({
        success: false,
        message: "Please provide phone number and password",
      });
    }

    const phoneClean = phone.replace(/[^0-9]/g, "");
    const user = await userModel.findOne({ phone: phoneClean });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "No account found with this phone number",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).send({
        success: false,
        message: "Invalid Credentials",
      });
    }

    const token = JWT.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    user.password = undefined;

    res.status(200).send({
      success: true,
      message: "Login Successfully",
      token,
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error In Phone Login API",
      error: error.message,
    });
  }
};

module.exports = { registerController, loginController, loginByPhoneController };
