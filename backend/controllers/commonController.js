const { Menu, User, Table, Room, Booking, TableImage, TablePoint, RestaurantBooking, RestaurantOrder } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_nisri_key_2026';

exports.get_api_bookings_userId = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.params.userId
    }).populate("roomId");
    const mappedBookings = bookings.map(b => ({
      _id: b._id,
      roomId: b.roomNumber || b.roomId && b.roomId.roomNumber || "?",
      type: b.roomId && b.roomId.category ? b.roomId.category : "Standard",
      price: b.roomId && b.roomId.price ? b.roomId.price : 0,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate,
      guests: b.guests,
      status: b.status,
      totalAmount: b.totalAmount
    }));
    res.json({
      success: true,
      bookings: mappedBookings
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

