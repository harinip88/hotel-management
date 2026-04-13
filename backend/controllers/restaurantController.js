const { Menu, User, Table, Room, Booking, TableImage, TablePoint, RestaurantBooking, RestaurantOrder } = require('../models');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_nisri_key_2026';

exports.get_api_restaurant_images = async (req, res) => {
  try {
    const images = await TableImage.find({
      isActive: true
    });
    res.json({
      success: true,
      images
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error fetching images"
    });
  }
};

exports.get_api_restaurant_images_imageId = async (req, res) => {
  try {
    const image = await TableImage.findById(req.params.imageId);
    const tablePoints = await TablePoint.find({
      imageId: req.params.imageId
    });
    res.json({
      success: true,
      image,
      tablePoints
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error fetching image"
    });
  }
};

exports.post_api_admin_restaurant_images = async (req, res) => {
  const {
    imageUrl,
    imageType,
    title,
    description
  } = req.body;
  try {
    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: "Image URL required"
      });
    }
    const newImage = new TableImage({
      imageUrl,
      imageType: imageType || "normal",
      title: title || "Untitled",
      description: description || "",
      isActive: true
    });
    await newImage.save();
    res.json({
      success: true,
      message: "Image uploaded successfully",
      image: newImage
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_admin_restaurant_images_imageId = async (req, res) => {
  try {
    const {
      title,
      description,
      isActive
    } = req.body;
    const image = await TableImage.findByIdAndUpdate(req.params.imageId, {
      title,
      description,
      isActive,
      updatedAt: new Date()
    }, {
      new: true
    });
    res.json({
      success: true,
      message: "Image updated",
      image
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.delete_api_admin_restaurant_images_imageId = async (req, res) => {
  try {
    const {
      imageId
    } = req.params;

    // Delete the image
    const image = await TableImage.findByIdAndDelete(imageId);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found"
      });
    }

    // Delete all table points associated with this image
    await TablePoint.deleteMany({
      imageId
    });
    res.json({
      success: true,
      message: "Image and associated table points deleted successfully"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_restaurant_table_points_imageId = async (req, res) => {
  try {
    const tablePoints = await TablePoint.find({
      imageId: req.params.imageId
    });
    res.json({
      success: true,
      tablePoints
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error fetching table points"
    });
  }
};

exports.post_api_admin_restaurant_table_points = async (req, res) => {
  const {
    tableNumber,
    capacity,
    category,
    position,
    imageId,
    price
  } = req.body;
  try {
    const newPoint = new TablePoint({
      tableNumber,
      capacity,
      category,
      position,
      imageId,
      price: price || 500
    });
    await newPoint.save();
    res.json({
      success: true,
      message: "Table point added",
      point: newPoint
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_admin_restaurant_table_points_pointId = async (req, res) => {
  try {
    const {
      tableNumber,
      capacity,
      category,
      position,
      price
    } = req.body;
    const point = await TablePoint.findByIdAndUpdate(req.params.pointId, {
      tableNumber,
      capacity,
      category,
      position,
      price
    }, {
      new: true
    });
    res.json({
      success: true,
      message: "Table point updated",
      point
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.delete_api_admin_restaurant_table_points_pointId = async (req, res) => {
  try {
    const point = await TablePoint.findByIdAndDelete(req.params.pointId);
    if (!point) {
      return res.status(404).json({
        success: false,
        message: "Table point not found"
      });
    }
    res.json({
      success: true,
      message: "Table point deleted"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_restaurant_available_tables = async (req, res) => {
  const {
    bookingDate,
    bookingTime
  } = req.body;
  try {
    const bookedTables = await RestaurantBooking.find({
      bookingDate: new Date(bookingDate),
      bookingTime,
      status: {
        $in: ["pending", "confirmed"]
      }
    });
    const bookedTableIds = bookedTables.map(b => b.tableId.toString());
    res.json({
      success: true,
      bookedTableIds,
      message: `${bookedTables.length} tables booked for this time`
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_tables_book = async (req, res) => {
  try {
    const {
      tableNumber
    } = req.body;
    await Table.findOneAndUpdate({
      tableNumber
    }, {
      isBooked: true,
      status: "booked"
    });
    res.json({
      success: true,
      message: "Table booked"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_restaurant_bookings_userId = async (req, res) => {
  try {
    const bookings = await RestaurantBooking.find({
      userId: req.params.userId
    }).sort({
      createdAt: -1
    });
    res.json({
      success: true,
      bookings
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_restaurant_booking_by_id_bookingId = async (req, res) => {
  try {
    const {
      bookingId
    } = req.params;
    let booking = await RestaurantBooking.findOne({
      bookingId
    });
    if (booking) return res.json({
      success: true,
      booking
    });

    // Fallback to check RoomBooking if not table
    booking = await Booking.findOne({
      bookingId
    });
    if (booking) return res.json({
      success: true,
      booking
    });
    res.status(404).json({
      success: false,
      message: "Booking not found"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_restaurant_book_table = async (req, res) => {
  const {
    userId,
    tableId,
    tableNumber,
    bookingDate,
    bookingTime,
    persons,
    specialRequests,
    selectedSlot,
    slotPrice
  } = req.body;
  try {
    // Check if table is already booked for this time
    const existing = await RestaurantBooking.findOne({
      tableId,
      bookingDate: new Date(bookingDate),
      bookingTime,
      status: {
        $in: ["pending", "confirmed"]
      }
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Table already booked for this time"
      });
    }
    const bookingId = `BOOK-${Date.now()}`;
    const newBooking = new RestaurantBooking({
      bookingId,
      userId,
      tableId,
      tableNumber,
      bookingDate: new Date(bookingDate),
      bookingTime,
      persons,
      specialRequests,
      selectedSlot: selectedSlot || "",
      slotPrice: slotPrice || 0,
      totalAmount: slotPrice || 0,
      status: "confirmed"
    });
    await newBooking.save();
    res.json({
      success: true,
      message: "Table booked successfully",
      booking: newBooking
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_restaurant_cancel_booking = async (req, res) => {
  try {
    const {
      bookingId
    } = req.body;
    const booking = await RestaurantBooking.findByIdAndUpdate(bookingId, {
      status: "cancelled"
    }, {
      new: true
    });
    res.json({
      success: true,
      message: "Booking cancelled",
      booking
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_restaurant_orders_userId = async (req, res) => {
  try {
    const orders = await RestaurantOrder.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json({
      success: true,
      orders
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_restaurant_orders_bookingId = async (req, res) => {
  try {
    const order = await RestaurantOrder.findOne({
      bookingId: req.params.bookingId
    });
    res.json({
      success: true,
      order
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_restaurant_orders = async (req, res) => {
  const {
    bookingId,
    userId,
    items
  } = req.body;
  try {
    // Normalise items — frontend may send 'name' or 'itemName'
    const normalisedItems = (items || []).map(item => ({
      name: item.name || item.itemName || "Unknown",
      itemName: item.name || item.itemName || "Unknown",
      quantity: item.quantity || 1,
      price: item.price || 0,
      subtotal: item.subtotal || item.price * item.quantity || 0
    }));
    const subtotal = normalisedItems.reduce((sum, item) => sum + item.subtotal, 0);
    const taxAmount = Math.floor(subtotal * 0.05);
    const totalPrice = subtotal + taxAmount;
    const orderId = `ORD-${Date.now()}`;
    const newOrder = new RestaurantOrder({
      orderId,
      bookingId: bookingId || "guest",
      userId: userId || "guest",
      items: normalisedItems,
      subtotal,
      taxAmount,
      deliveryFee: 0,
      totalPrice,
      paymentStatus: "pending"
    });
    await newOrder.save();
    res.json({
      success: true,
      message: "Order created successfully",
      order: newOrder
    });
  } catch (err) {
    console.error("Order creation error:", err.message);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_restaurant_orders_cancel = async (req, res) => {
  try {
    const { id } = req.body;
    const isMongoId = mongoose.Types.ObjectId.isValid(id);
    const filter = isMongoId ? { _id: id } : { orderId: id };
    
    const order = await RestaurantOrder.findOneAndUpdate(
      filter,
      { status: "cancelled", orderStatus: "cancelled" },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    
    res.json({ success: true, message: "Order cancelled" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.post_api_restaurant_orders_orderId_pay = async (req, res) => {
  const { paymentMethod } = req.body;
  try {
    const { orderId } = req.params;
    const isMongoId = mongoose.Types.ObjectId.isValid(orderId);
    const filter = isMongoId ? { _id: orderId } : { orderId };

    // Only update payment status — do NOT touch orderStatus so the kitchen can still see it
    const order = await RestaurantOrder.findOneAndUpdate(
      filter,
      {
        paymentStatus: 'completed',
        paymentMethod: paymentMethod || 'upi'
      },
      { new: true, runValidators: false }
    );

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, message: 'Payment recorded', order });
  } catch (err) {
    console.error('Pay order error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Dedicated endpoint for the kitchen to mark food as prepared/complete
exports.post_api_restaurant_orders_orderId_complete = async (req, res) => {
  try {
    const { orderId } = req.params;
    const isMongoId = mongoose.Types.ObjectId.isValid(orderId);
    const filter = isMongoId ? { _id: orderId } : { orderId };

    const order = await RestaurantOrder.findOneAndUpdate(
      filter,
      { orderStatus: 'completed' },
      { new: true, runValidators: false }
    );

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, message: 'Order marked as complete by kitchen', order });
  } catch (err) {
    console.error('Kitchen complete order error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.get_api_admin_restaurant_orders = async (req, res) => {
  try {
    // Show all orders not yet completed by the kitchen, regardless of payment status.
    // This ensures paid-but-unprepared orders remain visible to kitchen staff.
    const orders = await RestaurantOrder.find({
      orderStatus: { $ne: 'completed' }
    }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.get_api_admin_financials_kitchen = async (req, res) => {
  try {
    const totalOrders = await RestaurantOrder.countDocuments();
    const completedOrders = await RestaurantOrder.countDocuments({ paymentStatus: 'completed' });
    const pendingOrders  = await RestaurantOrder.countDocuments({ paymentStatus: 'pending' });
    const cancelledOrders = await RestaurantOrder.countDocuments({ paymentStatus: 'failed' });

    // Total revenue from completed orders
    const revenueResult = await RestaurantOrder.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Recent completed orders (last 10)
    const recentOrders = await RestaurantOrder.find({ paymentStatus: 'completed' })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('orderId bookingId totalPrice items createdAt');

    res.json({
      success: true,
      stats: {
        totalOrders,
        completedOrders,
        pendingOrders,
        cancelledOrders,
        totalRevenue
      },
      recentOrders
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.get_api_tables = async (req, res) => {
  try {
    const tables = await Table.find().sort({
      tableNumber: 1
    });
    res.json({
      success: true,
      tables
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.get_api_admin_tables = async (req, res) => {
  try {
    const tables = await Table.find().sort({
      tableNumber: 1
    });
    res.json({
      success: true,
      tables
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.post_api_admin_tables = async (req, res) => {
  let {
    tableNumber,
    title,
    description,
    imageUrl,
    capacity,
    category,
    price
  } = req.body;
  try {
    // Auto switch category
    const cap = parseInt(capacity) || 2;
    const cat = cap > 2 ? 'large' : 'single';
    const newTable = new Table({
      tableNumber: parseInt(tableNumber),
      title: title || `Table #${tableNumber}`,
      description: description || "",
      imageUrl: imageUrl || "",
      capacity: cap,
      category: cat,
      price: parseInt(price) || 500
    });
    await newTable.save();
    res.json({
      success: true,
      message: "Table created",
      table: newTable
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.put_api_admin_tables_id_toggle_status = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (table) {
      table.isBooked = !table.isBooked;
      await table.save();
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

exports.delete_api_admin_tables_id = async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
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

