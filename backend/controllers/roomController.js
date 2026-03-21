const { Menu, User, Table, Room, Booking, TableImage, TablePoint, RestaurantBooking, RestaurantOrder } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_nisri_key_2026';

exports.get_api_admin_rooms = async (req, res) => {
  try {
    const rooms = await Room.find().sort({
      createdAt: -1
    });
    res.json({
      success: true,
      rooms
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_admin_rooms = async (req, res) => {
  try {
    const {
      roomId,
      type,
      price,
      image360,
      description,
      capacity,
      amenities
    } = req.body;
    const room = new Room({
      roomNumber: roomId,
      category: type || "single",
      price: price || 2500,
      image: image360 || "",
      description: description || "",
      capacity: capacity || 2,
      amenities: amenities || [],
      isAvailable: true
    });
    await room.save();
    res.json({
      success: true,
      room
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_admin_rooms_id_toggle_status = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (room) {
      room.isAvailable = !room.isAvailable;
      await room.save();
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

exports.delete_api_admin_rooms_id = async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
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

exports.get_api_rooms = async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json({
      success: true,
      rooms
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_rooms_book = async (req, res) => {
  const {
    userId,
    roomId,
    checkInDate,
    checkOutDate,
    guests,
    specialRequests
  } = req.body;
  try {
    const bookingId = `ROOM-${Date.now()}`;
    const newBooking = new Booking({
      bookingId,
      userId,
      roomId,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      guests,
      specialRequests,
      status: "confirmed"
    });
    await newBooking.save();
    res.json({
      success: true,
      message: "Room booked successfully",
      booking: newBooking
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

