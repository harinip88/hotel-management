const mongoose = require("mongoose");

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
  selectedSlot: String,
  slotPrice: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed", "cancelled"],
    default: "pending",
  },
  totalAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});
const RestaurantBooking = mongoose.model(
  "RestaurantBooking",
  restaurantBookingSchema,
);

const restaurantOrderSchema = new mongoose.Schema({
  orderId: String,
  bookingId: String,
  userId: { type: String, default: "guest" },
  items: [
    {
      menuId: { type: mongoose.Schema.Types.ObjectId, required: false },
      name: String,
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




module.exports = { Menu, User, Table, Room, Booking, TableImage, TablePoint, RestaurantBooking, RestaurantOrder };