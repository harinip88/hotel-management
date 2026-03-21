const { Menu, User, Table, Room, Booking, TableImage, TablePoint, RestaurantBooking, RestaurantOrder } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_nisri_key_2026';

exports.get_api_admin_users = async (req, res) => {
  try {
    const users = await User.find({}, {
      password: 0
    }).sort({
      createdAt: -1
    });
    res.json({
      success: true,
      users
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.delete_api_admin_users_id = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({
      success: true
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_admin_users_id_password = async (req, res) => {
  try {
    const {
      newPassword
    } = req.body;
    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(req.params.id, {
      password: hashed
    });
    res.json({
      success: true,
      message: "Password updated"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_register = async (req, res) => {
  const {
    role,
    identifier,
    password,
    firstName,
    lastName,
    phone,
    email,
    address
  } = req.body;
  try {
    const existingUser = await User.findOne({
      identifier
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const idCardImage = req.file ? `/uploads/${req.file.filename}` : "";
    const newUser = new User({
      role,
      identifier,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      email,
      address,
      idCardImage
    });
    await newUser.save();
    res.json({
      success: true,
      message: "User registered successfully"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_login = async (req, res) => {
  const {
    identifier,
    password,
    role
  } = req.body;
  try {
    const user = await User.findOne({
      identifier,
      role
    });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }
    const token = jwt.sign({
      userId: user._id,
      role: user.role
    }, JWT_SECRET, {
      expiresIn: "7d"
    });
    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        role: user.role,
        identifier: user.identifier,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_profile_id = async (req, res) => {
  try {
    const user = await User.findById(req.params.id, {
      password: 0
    });
    if (!user) return res.status(404).json({
      success: false,
      message: "Profile not found"
    });
    res.json({
      success: true,
      user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_profile_id = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      email,
      address
    } = req.body;
    const updateData = {
      firstName,
      lastName,
      phone,
      email,
      address
    };
    if (req.file) {
      updateData.idCardImage = `/uploads/${req.file.filename}`;
    }
    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      select: "-password"
    });
    res.json({
      success: true,
      message: "Profile updated successfully",
      user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

