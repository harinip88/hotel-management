const { Menu, User, Table, Room, Booking, TableImage, TablePoint, RestaurantBooking, RestaurantOrder } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_nisri_key_2026';

exports.get_api_admin_menu = async (req, res) => {
  try {
    const items = await Menu.find().sort({
      category: 1
    });
    res.json({
      success: true,
      items
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_admin_menu = async (req, res) => {
  try {
    const {
      category,
      name,
      price,
      desc,
      image
    } = req.body;
    const item = new Menu({
      category,
      name,
      price,
      desc,
      image
    });
    await item.save();
    res.json({
      success: true,
      item
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_admin_menu_id_toggle_availability = async (req, res) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (item) {
      item.isAvailable = !item.isAvailable;
      await item.save();
    }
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

exports.delete_api_admin_menu_id = async (req, res) => {
  try {
    await Menu.findByIdAndDelete(req.params.id);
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

exports.get_api_menu = async (req, res) => {
  try {
    const items = await Menu.find({});

    // Group items by category
    const menuData = items.reduce((acc, item) => {
      // Skip items that are explicitly set to unavailable (false)
      if (item.isAvailable === false) return acc;
      const category = item.category || "General";
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    }, {});
    console.log("Grouped menuData keys:", Object.keys(menuData));
    res.json({
      success: true,
      menuData
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

