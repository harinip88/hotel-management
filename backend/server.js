const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "supersecret_nisri_key_2026";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Serve uploaded files as static
app.use("/uploads", express.static(uploadsDir));

// Base Model Schemas
const menuSchema = new mongoose.Schema({
  id: Number,
  category: String,
  name: String,
  price: Number,
  image: String,
  desc: String,
  isAvailable: { type: Boolean, default: true },
});
const Menu = mongoose.model("Menu", menuSchema);

const userSchema = new mongoose.Schema({
  role: String,
  identifier: String,
  password: String,
  firstName: { type: String, default: "" },
  lastName: { type: String, default: "" },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  address: { type: String, default: "" },
  idCardImage: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});
const User = mongoose.model("User", userSchema);

const tableSchema = new mongoose.Schema({
  tableNumber: { type: Number, required: true },
  title: { type: String, default: "" },
  description: { type: String, default: "" },
  imageUrl: { type: String, default: "" },
  capacity: { type: Number, default: 2 },
  status: { type: String, enum: ["available", "booked"], default: "available" },
  isBooked: { type: Boolean, default: false },
  price: { type: Number, default: 500 },
});
const Table = mongoose.model("Table", tableSchema);

const orderSchema = new mongoose.Schema({
  id: Number,
  table: String,
  items: Array,
  time: String,
  status: {
    type: String,
    enum: ["pending", "preparing", "completed", "cancelled"],
    default: "pending",
  },
});
const Order = mongoose.model("Order", orderSchema);

const roomSchema = new mongoose.Schema({
  roomNumber: String,
  category: String,
  price: Number,
  image: String,
  description: String,
  capacity: Number,
  amenities: [String],
  isAvailable: Boolean,
  createdAt: { type: Date, default: Date.now },
});
const Room = mongoose.model("Room", roomSchema);

const bookingSchema = new mongoose.Schema({
  bookingId: String,
  userId: mongoose.Schema.Types.ObjectId,
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
  roomNumber: String,
  checkInDate: Date,
  checkOutDate: Date,
  guests: Number,
  specialRequests: String,
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending",
  },
  totalAmount: Number,
  createdAt: { type: Date, default: Date.now },
});
const Booking = mongoose.model("Booking", bookingSchema);

// Restaurant Schemas
const tableImageSchema = new mongoose.Schema({
  imageUrl: String,
  imageType: { type: String, enum: ["360", "normal"], default: "normal" },
  title: String,
  description: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
const TableImage = mongoose.model("TableImage", tableImageSchema);

const tablePointSchema = new mongoose.Schema({
  tableNumber: Number,
  capacity: Number,
  category: String,
  position: {
    top: Number,
    left: Number,
  },
  status: { type: String, enum: ["available", "booked"], default: "available" },
  imageId: mongoose.Schema.Types.ObjectId,
  price: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});
const TablePoint = mongoose.model("TablePoint", tablePointSchema);

const restaurantBookingSchema = new mongoose.Schema({
  bookingId: String,
  userId: mongoose.Schema.Types.ObjectId,
  tableId: mongoose.Schema.Types.ObjectId,
  tableNumber: Number,
  bookingDate: Date,
  bookingTime: String,
  persons: Number,
  specialRequests: String,
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending",
  },
  totalAmount: { type: Number, default: 590 },
  createdAt: { type: Date, default: Date.now },
});
const RestaurantBooking = mongoose.model(
  "RestaurantBooking",
  restaurantBookingSchema,
);

const restaurantOrderSchema = new mongoose.Schema({
  orderId: String,
  bookingId: String,
  userId: mongoose.Schema.Types.ObjectId,
  items: [
    {
      menuId: mongoose.Schema.Types.ObjectId,
      itemName: String,
      quantity: Number,
      price: Number,
      subtotal: Number,
    },
  ],
  subtotal: Number,
  taxAmount: Number,
  deliveryFee: Number,
  totalPrice: Number,
  paymentStatus: {
    type: String,
    enum: ["pending", "completed", "failed"],
    default: "pending",
  },
  paymentMethod: String,
  orderStatus: {
    type: String,
    enum: ["pending", "preparing", "ready", "completed"],
    default: "pending",
  },
  createdAt: { type: Date, default: Date.now },
});
const RestaurantOrder = mongoose.model(
  "RestaurantOrder",
  restaurantOrderSchema,
);



// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/harini_restaurant")
  .then(() => console.log("✅ MongoDB Connected - harini_restaurant"))
  .catch((err) => console.log("❌ MongoDB Connection Error:", err));

// Users
app.get("/api/admin/users", async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete("/api/admin/users/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put("/api/admin/users/:id/password", async (req, res) => {
  try {
    const { newPassword } = req.body;
    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(req.params.id, { password: hashed });
    res.json({ success: true, message: "Password updated" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Rooms
app.get("/api/admin/rooms", async (req, res) => {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 });
    res.json({ success: true, rooms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/admin/rooms", async (req, res) => {
  try {
    const { roomId, type, price, image360, description, capacity, amenities } = req.body;
    const room = new Room({
      roomNumber: roomId,
      category: type || "single",
      price: price || 2500,
      image: image360 || "",
      description: description || "",
      capacity: capacity || 2,
      amenities: amenities || [],
      isAvailable: true,
    });
    await room.save();
    res.json({ success: true, room });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put("/api/admin/rooms/:id/toggle-status", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (room) { room.isAvailable = !room.isAvailable; await room.save(); }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete("/api/admin/rooms/:id", async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Menu
app.get("/api/admin/menu", async (req, res) => {
  try {
    const items = await Menu.find().sort({ category: 1 });
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/admin/menu", async (req, res) => {
  try {
    const { category, name, price, desc, image } = req.body;
    const item = new Menu({ category, name, price, desc, image });
    await item.save();
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put("/api/admin/menu/:id/toggle-availability", async (req, res) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (item) { item.isAvailable = !item.isAvailable; await item.save(); }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete("/api/admin/menu/:id", async (req, res) => {
  try {
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Public menu for ordering
app.get("/api/menu", async (req, res) => {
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

    res.json({ success: true, menuData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// = AUTHENTICATION ROUTES ====================

app.post("/api/register", upload.single("idCardImage"), async (req, res) => {
  const {
    role,
    identifier,
    password,
    firstName,
    lastName,
    phone,
    email,
    address,
  } = req.body;

  try {
    const existingUser = await User.findOne({ identifier });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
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
      idCardImage,
    });

    await newUser.save();
    res.json({ success: true, message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  const { identifier, password, role } = req.body;

  try {
    const user = await User.findOne({ identifier, role });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, {
      expiresIn: "7d",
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
        lastName: user.lastName,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== PROFILE ROUTES ====================

app.get("/api/profile/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id, { password: 0 });
    if (!user) return res.status(404).json({ success: false, message: "Profile not found" });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put("/api/profile/:id", upload.single("idCardImage"), async (req, res) => {
  try {
    const { firstName, lastName, phone, email, address } = req.body;
    const updateData = { firstName, lastName, phone, email, address };
    
    if (req.file) {
      updateData.idCardImage = `/uploads/${req.file.filename}`;
    }
    
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, select: "-password" });
    res.json({ success: true, message: "Profile updated successfully", user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== RESTAURANT IMAGE ROUTES ====================

// Get all active restaurant images
app.get("/api/restaurant/images", async (req, res) => {
  try {
    const images = await TableImage.find({ isActive: true });
    res.json({ success: true, images });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching images" });
  }
});

// Get specific image
app.get("/api/restaurant/images/:imageId", async (req, res) => {
  try {
    const image = await TableImage.findById(req.params.imageId);
    const tablePoints = await TablePoint.find({ imageId: req.params.imageId });
    res.json({ success: true, image, tablePoints });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching image" });
  }
});

// Admin: Upload new image
app.post("/api/admin/restaurant/images", async (req, res) => {
  const { imageUrl, imageType, title, description } = req.body;

  try {
    if (!imageUrl) {
      return res
        .status(400)
        .json({ success: false, message: "Image URL required" });
    }

    const newImage = new TableImage({
      imageUrl,
      imageType: imageType || "normal",
      title: title || "Untitled",
      description: description || "",
      isActive: true,
    });

    await newImage.save();
    res.json({
      success: true,
      message: "Image uploaded successfully",
      image: newImage,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: Update image
app.put("/api/admin/restaurant/images/:imageId", async (req, res) => {
  try {
    const { title, description, isActive } = req.body;
    const image = await TableImage.findByIdAndUpdate(
      req.params.imageId,
      { title, description, isActive, updatedAt: new Date() },
      { new: true },
    );
    res.json({ success: true, message: "Image updated", image });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: Delete image and its associated table points
app.delete("/api/admin/restaurant/images/:imageId", async (req, res) => {
  try {
    const { imageId } = req.params;

    // Delete the image
    const image = await TableImage.findByIdAndDelete(imageId);
    if (!image) {
      return res
        .status(404)
        .json({ success: false, message: "Image not found" });
    }

    // Delete all table points associated with this image
    await TablePoint.deleteMany({ imageId });

    res.json({
      success: true,
      message: "Image and associated table points deleted successfully",
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== RESTAURANT TABLE POINTS ROUTES ====================

// Get table points for a specific image
app.get("/api/restaurant/table-points/:imageId", async (req, res) => {
  try {
    const tablePoints = await TablePoint.find({ imageId: req.params.imageId });
    res.json({ success: true, tablePoints });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching table points" });
  }
});

// Admin: Add table point
app.post("/api/admin/restaurant/table-points", async (req, res) => {
  const { tableNumber, capacity, category, position, imageId, price } =
    req.body;

  try {
    const newPoint = new TablePoint({
      tableNumber,
      capacity,
      category,
      position,
      imageId,
      price: price || 500,
    });

    await newPoint.save();
    res.json({ success: true, message: "Table point added", point: newPoint });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: Update table point
app.put("/api/admin/restaurant/table-points/:pointId", async (req, res) => {
  try {
    const { tableNumber, capacity, category, position, price } = req.body;
    const point = await TablePoint.findByIdAndUpdate(
      req.params.pointId,
      { tableNumber, capacity, category, position, price },
      { new: true },
    );
    res.json({ success: true, message: "Table point updated", point });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin: Delete table point
app.delete("/api/admin/restaurant/table-points/:pointId", async (req, res) => {
  try {
    const point = await TablePoint.findByIdAndDelete(req.params.pointId);
    if (!point) {
      return res
        .status(404)
        .json({ success: false, message: "Table point not found" });
    }
    res.json({ success: true, message: "Table point deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== RESTAURANT BOOKING ROUTES ====================

// Get available tables for a date/time
app.post("/api/restaurant/available-tables", async (req, res) => {
  const { bookingDate, bookingTime } = req.body;

  try {
    const bookedTables = await RestaurantBooking.find({
      bookingDate: new Date(bookingDate),
      bookingTime,
      status: { $in: ["pending", "confirmed"] },
    });

    const bookedTableIds = bookedTables.map((b) => b.tableId.toString());

    res.json({
      success: true,
      bookedTableIds,
      message: `${bookedTables.length} tables booked for this time`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// For Menu.jsx table booking
app.post("/api/tables/book", async (req, res) => {
  try {
    const { tableNumber } = req.body;
    await Table.findOneAndUpdate({ tableNumber }, { isBooked: true, status: "booked" });
    res.json({ success: true, message: "Table booked" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get user's bookings
app.get("/api/restaurant/bookings/:userId", async (req, res) => {
  try {
    const bookings = await RestaurantBooking.find({
      userId: req.params.userId,
    }).sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create table booking
app.post("/api/restaurant/book-table", async (req, res) => {
  const {
    userId,
    tableId,
    tableNumber,
    bookingDate,
    bookingTime,
    persons,
    specialRequests,
  } = req.body;

  try {
    // Check if table is already booked for this time
    const existing = await RestaurantBooking.findOne({
      tableId,
      bookingDate: new Date(bookingDate),
      bookingTime,
      status: { $in: ["pending", "confirmed"] },
    });

    if (existing) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Table already booked for this time",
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
      status: "confirmed",
      totalAmount: 590,
    });

    await newBooking.save();
    res.json({
      success: true,
      message: "Table booked successfully",
      booking: newBooking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Cancel booking
app.post("/api/restaurant/cancel-booking", async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await RestaurantBooking.findByIdAndUpdate(
      bookingId,
      { status: "cancelled" },
      { new: true },
    );
    res.json({ success: true, message: "Booking cancelled", booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== ROOM BOOKINGS ROUTES ====================

app.get("/api/bookings/:userId", async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId }).populate("roomId");
    
        const mappedBookings = bookings.map(b => ({
      _id: b._id,
      roomId: b.roomNumber || (b.roomId && b.roomId.roomNumber) || "?",
      type: b.roomId && b.roomId.category ? b.roomId.category : "Standard",
      price: b.roomId && b.roomId.price ? b.roomId.price : 0,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate,
      guests: b.guests,
      status: b.status,
      totalAmount: b.totalAmount,
    }));

    res.json({ success: true, bookings: mappedBookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== TABLE ORDERS ROUTES (Menu & Kitchen) ====================

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ id: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/orders", async (req, res) => {
  const { id, table, items, time, status } = req.body;
  try {
    const newOrder = new Order({ id, table, items, time, status });
    await newOrder.save();
    res.json({ success: true, order: newOrder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/orders/complete", async (req, res) => {
  const { id } = req.body;
  try {
    await Order.findByIdAndDelete(id);
    res.json({ success: true, message: "Order completed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/orders/cancel", async (req, res) => {
  const { id } = req.body;
  console.log("Cancel request ID:", id);

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status: "cancelled" },
      { new: true }
    );

    if (!updatedOrder) {
      return res.json({ success: false, message: "Order not found" });
    }

    res.json({
      success: true,
      message: "Order cancelled successfully",
      order: updatedOrder,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// ==================== RESTAURANT ORDER ROUTES ====================

// Get order for booking
app.get("/api/restaurant/orders/:bookingId", async (req, res) => {
  try {
    const order = await RestaurantOrder.findOne({
      bookingId: req.params.bookingId,
    });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create order
app.post("/api/restaurant/orders", async (req, res) => {
  const { bookingId, userId, items } = req.body;

  try {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const taxAmount = subtotal * 0.05; // 5% tax
    const totalPrice = subtotal + taxAmount;

    const orderId = `ORD-${Date.now()}`;
    const newOrder = new RestaurantOrder({
      orderId,
      bookingId,
      userId,
      items,
      subtotal,
      taxAmount,
      deliveryFee: 0,
      totalPrice,
      paymentStatus: "pending",
    });

    await newOrder.save();
    res.json({
      success: true,
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mark order as paid
app.post("/api/restaurant/orders/:orderId/pay", async (req, res) => {
  const { paymentMethod } = req.body;

  try {
    const order = await RestaurantOrder.findByIdAndUpdate(
      req.params.orderId,
      { paymentStatus: "completed", paymentMethod, orderStatus: "preparing" },
      { new: true },
    );
    res.json({ success: true, message: "Payment successful", order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all orders (admin)
app.get("/api/admin/restaurant/orders", async (req, res) => {
  try {
    const orders = await RestaurantOrder.find().sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== MENU ROUTES ====================

// Duplicate endpoint removed
// JWT authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(401).json({ success: false, message: 'Invalid token' });
    req.user = user;
    next();
  });
}

// ==================== ROOMS ROUTES ====================

app.get("/api/rooms", async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json({ success: true, rooms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/rooms/book", async (req, res) => {
  const { userId, roomId, checkInDate, checkOutDate, guests, specialRequests } = req.body;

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
      status: "confirmed",
    });

    await newBooking.save();
    res.json({
      success: true,
      message: "Room booked successfully",
      booking: newBooking,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== TABLES STANDALONE CARD ROUTES ====================
app.get("/api/tables", async (req, res) => {
    try {
      const tables = await Table.find().sort({ tableNumber: 1 });
      res.json({ success: true, tables });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
});

app.get("/api/admin/tables", async (req, res) => {
    try {
      const tables = await Table.find().sort({ tableNumber: 1 });
      res.json({ success: true, tables });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
});

app.post("/api/admin/tables", async (req, res) => {
    let { tableNumber, title, description, imageUrl, capacity, category, price } = req.body;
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
       res.json({ success: true, message: "Table created", table: newTable });
    } catch (err) {
       res.status(500).json({ success: false, message: err.message });
    }
});

app.put("/api/admin/tables/:id/toggle-status", async (req, res) => {
    try {
       const table = await Table.findById(req.params.id);
       if(table) {
           table.isBooked = !table.isBooked;
           await table.save();
       }
       res.json({ success: true });
    } catch (err) {
       res.status(500).json({ success: false, message: err.message });
    }
});

app.delete("/api/admin/tables/:id", async (req, res) => {
    try {
       await Table.findByIdAndDelete(req.params.id);
       res.json({ success: true });
    } catch (err) {
       res.status(500).json({ success: false, message: err.message });
    }
});

// ==================== SERVER START ====================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database: harini_restaurant`);
  console.log(`🔒 JWT_SECRET configured`);
});
