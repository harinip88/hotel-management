const fs = require('fs');

let serverFile = fs.readFileSync('server.js', 'utf8');

// If the file starts with BOM or null bytes, it might be utf16le
if (serverFile.indexOf('\0') !== -1) {
  serverFile = fs.readFileSync('server.js', 'utf16le');
}

const oldOrderSchema = `const orderSchema = new mongoose.Schema({
  id: Number,
  table: String,
  items: Array,
  time: String,
  status: { type: String, default: "pending" },
});`;

const newOrderSchema = `const orderSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  table: String,
  items: Array,
  time: String,
  status: {
    type: String,
    enum: ["pending", "preparing", "completed", "cancelled"],
    default: "pending",
  },
});`;

const oldCancelAPI = `app.post("/api/orders/cancel", async (req, res) => {
  const { id } = req.body;
  try {
    await Order.findOneAndDelete({ id });
    res.json({ success: true, message: "Order cancelled" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});`;

const newCancelAPI = `app.post("/api/orders/cancel", async (req, res) => {
  const { id } = req.body;
  console.log("Cancel request ID:", id);
  try {
    const updatedOrder = await Order.findOneAndUpdate(
      { id: id },
      { status: "cancelled" },
      { new: true }
    );
    if (!updatedOrder) {
      return res.json({ success: false, message: "Order not found" });
    }
    res.json({ success: true, message: "Order cancelled", order: updatedOrder });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});`;

let updated = serverFile;

if (updated.includes(oldOrderSchema)) {
  updated = updated.replace(oldOrderSchema, newOrderSchema);
  console.log("Updated orderSchema");
} else {
  // Try regex if exact match fails due to CR/LF
  updated = updated.replace(/const orderSchema = new mongoose\.Schema\(\{\s*id: Number,\s*table: String,\s*items: Array,\s*time: String,\s*status: \{ type: String, default: "pending" \},\s*\}\);/, newOrderSchema);
  console.log("Updated orderSchema via regex");
}

if (updated.includes(oldCancelAPI)) {
  updated = updated.replace(oldCancelAPI, newCancelAPI);
  console.log("Updated cancel API");
} else {
  updated = updated.replace(/app\.post\("\/api\/orders\/cancel", async \(req, res\) => \{\s*const \{ id \} = req\.body;\s*try \{\s*await Order\.findOneAndDelete\(\{ id \}\);\s*res\.json\(\{ success: true, message: "Order cancelled" \}\);\s*\} catch \(err\) \{\s*res\.status\(500\)\.json\(\{ success: false, message: err\.message \}\);\s*\}\s*\}\);/, newCancelAPI);
  console.log("Updated cancel API via regex");
}

fs.writeFileSync('server.js', updated, 'utf8');
console.log('Saved server.js');
