const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");

const registerController = async (req, res) => {
  try {
    const { name, address, email, contact, password, role, bloodGroup } = req.body;

    // ====================
    // Validation using RegEx
    // ====================
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const addressRegex = /^[a-zA-Z0-9\s,.-]{5,100}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const contactRegex = /^\d{10,}$/;
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)[A-Za-z\d]{6,}$/;

    let errors = [];

    if (!nameRegex.test(name)) errors.push({ field: "name", message: "Invalid name" });
    if (!addressRegex.test(address)) errors.push({ field: "address", message: "Invalid address" });
    if (!emailRegex.test(email)) errors.push({ field: "email", message: "Invalid email" });
    if (!contactRegex.test(contact)) errors.push({ field: "contact", message: "Contact must be at least 10 digits" });
    if (!passwordRegex.test(password)) errors.push({ field: "password", message: "Password must be at least 6 characters and alphanumeric" });
    
    if (role === "donor" && !bloodGroup) {
      errors.push({ field: "bloodGroup", message: "Blood group is required for donors" });
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // ====================
    // Check if user already exists
    // ====================
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A user with this email already exists!"
      });
    }

    // ====================
    // Hash password
    // ====================
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // ====================
    // Create user
    // ====================
    const user = new userModel({
      name,
      address,
      email,
      contact,
      password: hashedPassword,
      role,
      bloodGroup: role === "donor" ? bloodGroup : undefined,
    });

    await user.save();

    // Remove password from response
    const { password: pwd, ...userData } = user._doc;

    return res.status(201).json({
      success: true,
      message: "Registration successful!",
      user: userData
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error in registration",
      error: error.message
    });
  }
};

// module.exports = registerController;
module.exports = { registerController };
