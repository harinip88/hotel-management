import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import "../styles/restaurant-menu.css";
import { QRCodeCanvas } from "qrcode.react";

function RestaurantMenu() {
  const navigate = useNavigate();

  const [menu, setMenu] = useState({});
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [orderStep, setOrderStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tables, setTables] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [locationType, setLocationType] = useState("table");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [userBookings, setUserBookings] = useState([]);
  const [hasBookings, setHasBookings] = useState(true);
  const [smartInputValue, setSmartInputValue] = useState("");

  useEffect(() => {
    fetchMenu();
    fetchTablesAndRooms();
    fetchUserBookings();
    // Load cart from localStorage
    const savedCart = localStorage.getItem("restaurantCart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const fetchUserBookings = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId || userId === "guest") {
      setHasBookings(false);
      return;
    }
    
    try {
       const tRes = await fetch(`/api/restaurant/bookings/${userId}`);
       const tData = await tRes.json();
       const rRes = await fetch(`/api/bookings/${userId}`);
       const rData = await rRes.json();
       
       const tBookings = tData.bookings || [];
       const rBookings = rData.bookings || [];
       
       const allBookings = [...tBookings, ...rBookings];
       setUserBookings(allBookings);
       setHasBookings(allBookings.length > 0);
    } catch (err) {
       console.error("Error fetching user bookings:", err);
    }
  };

  const fetchTablesAndRooms = async () => {
    try {
      const tRes = await fetch("/api/tables");
      const tData = await tRes.json();
      if (tData.success) setTables(tData.tables);

      const rRes = await fetch("/api/rooms");
      const rData = await rRes.json();
      if (rData.success) setRooms(rData.rooms);
    } catch (err) {
      console.error("Error fetching tables/rooms:", err);
    }
  };

  const handleSmartInputChange = (e) => {
    const val = e.target.value;
    setSmartInputValue(val);

    const lowerVal = val.toLowerCase();
    if (lowerVal.includes("my room") || lowerVal.includes("my table") || lowerVal.includes("room 101")) {
      const activeBooking = userBookings.find(b => b.status === "confirmed");
      if (activeBooking) {
         const number = activeBooking.tableNumber || activeBooking.roomId;
         if (number) {
            setSmartInputValue(String(number));
            setSelectedLocation(String(number));
            toast.success(`Smart filled to your booking #${number}`);
         }
      }
    } else {
      setSelectedLocation(val);
    }
  };

  const fetchMenu = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/menu");
      const data = await response.json();
      if (data.menuData) {
        setMenu(data.menuData);
      }
    } catch (err) {
      console.error("Error fetching menu:", err);
      toast.error("Error loading menu");
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = (item) => {
    const existingItem = cart.find((c) => c._id === item._id);

    if (existingItem) {
      setCart(
        cart.map((c) =>
          c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      );
      toast.success("Quantity updated");
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
      toast.success("Added to cart");
    }
    setShowCart(true);
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(
      cart.map((c) => (c._id === itemId ? { ...c, quantity: newQuantity } : c)),
    );
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter((c) => c._id !== itemId));
    toast.success("Item removed from cart");
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const subtotal = calculateSubtotal();
  const taxAmount = Math.floor(subtotal * 0.05); // 5% tax
  const totalAmount = subtotal + taxAmount;

  const currentId = localStorage.getItem("currentBookingId");
  const activeB = userBookings.find(b => b.bookingId === currentId || b._id === currentId);
  const bookingCost = activeB ? (activeB.slotPrice || activeB.totalAmount || activeB.price || 0) : 0;
  const grandTotal = totalAmount + bookingCost;

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Please add items to your order");
      return;
    }
    setOrderStep(2);
  };

  const handleConfirmOrder = () => {
    // Always require the user to explicitly pick a service destination
    if (!selectedLocation || String(selectedLocation).trim() === "") {
      toast.error("Please select a Table or Room to serve your order");
      return;
    }
    // Set the booking id based on manually selected location
    localStorage.setItem("currentBookingId", `${locationType.toUpperCase()}-${selectedLocation}`);
    setOrderStep(3);
  };

  const handlePayment = async () => {
    setIsProcessing(true);

    const bookingId = localStorage.getItem("currentBookingId");
    const userId = localStorage.getItem("userId") || "guest";

    try {
      // Create order in database
      const orderResponse = await fetch("/api/restaurant/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          userId,
          items: cart.map(item => ({ ...item, subtotal: item.price * item.quantity })),
          subtotal,
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderData.success) {
        throw new Error(orderData.message || "Failed to create order in database");
      }

      // Simulate payment processing
      setTimeout(async () => {
        // Mark order as paid
        if (orderData.success) {
          await fetch(`/api/restaurant/orders/${orderData.order.orderId}/pay`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
        }

        setIsProcessing(false);
        setOrderStep(4);
        localStorage.removeItem("restaurantCart");
        setCart([]);
        toast.success("Order placed successfully!");
      }, 2500);
    } catch (err) {
      console.error("Error placing order:", err);
      setIsProcessing(false);
      toast.error("Error placing order");
    }
  };

  const handleBrowseMore = () => {
    setOrderStep(1);
    setShowCart(false);
  };

  return (
    <>
      <Navbar showBackButton={true} backLink="/customer-hub" />
      <div className="page-wrapper">
        <div className="restaurant-menu-container">
          {/* Order Step 1: Menu & Cart */}
          {orderStep === 1 && (
            <>
              <div className="menu-header">
                <h1>Our Menu</h1>
                <button
                  className="cart-badge-btn"
                  onClick={() => setShowCart(!showCart)}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  {cart.length > 0 && (
                    <span className="badge">{cart.length}</span>
                  )}
                </button>
              </div>

              <div className="menu-content">
                {/* Menu Items */}
                <div
                  className="menu-items-section"
                  style={{ flex: showCart ? 1 : 1 }}
                >
                  {Object.keys(menu).length > 0 ? (
                    Object.entries(menu).map(([category, items]) => (
                      <div key={category} className="menu-category">
                        <h2 className="category-title">{category}</h2>
                        <div className="items-grid">
                          {items.map((item) => (
                            <div key={item._id} className="menu-item-card">
                              {item.image && (
                                <div className="item-image">
                                  <img src={item.image} alt={item.name} />
                                </div>
                              )}
                              <div className="item-content">
                                <h3>{item.name}</h3>
                                {item.desc && (
                                  <p className="description">{item.desc}</p>
                                )}
                                <div className="item-footer">
                                  <span className="price">₹{item.price}</span>
                                  <button
                                    className="btn-add"
                                    onClick={() => addToCart(item)}
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-menu">
                      <p>{isLoading ? "Menu is loading..." : "No items found in menu"}</p>
                    </div>
                  )}
                </div>

                {/* Cart Sidebar */}
                {showCart && (
                  <div className="cart-sidebar">
                    <div className="cart-header">
                      <h2>Order Summary</h2>
                      <button
                        className="close-btn"
                        onClick={() => setShowCart(false)}
                      >
                        ✕
                      </button>
                    </div>

                    {cart.length > 0 ? (
                      <>
                        <div className="cart-items">
                          {cart.map((item) => (
                            <div key={item._id} className="cart-item">
                              <div className="item-details">
                                <p className="item-name">{item.name}</p>
                                <p className="item-price">₹{item.price}</p>
                              </div>
                              <div className="quantity-control">
                                <button
                                  onClick={() =>
                                    updateQuantity(item._id, item.quantity - 1)
                                  }
                                >
                                  −
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                  onClick={() =>
                                    updateQuantity(item._id, item.quantity + 1)
                                  }
                                >
                                  +
                                </button>
                              </div>
                              <button
                                className="btn-remove"
                                onClick={() => removeFromCart(item._id)}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="cart-summary">
                          <div className="summary-row">
                            <span>Subtotal</span>
                            <span>₹{subtotal}</span>
                          </div>
                          <div className="summary-row">
                            <span>Tax (5%)</span>
                            <span>₹{taxAmount}</span>
                          </div>
                          <div className="summary-row total">
                            <span>Total</span>
                            <span>₹{totalAmount}</span>
                          </div>
                        </div>

                        <button
                          className="btn-checkout"
                          onClick={handleCheckout}
                        >
                          Proceed to Checkout
                        </button>
                      </>
                    ) : (
                      <div className="empty-cart">
                        <p>Your cart is empty</p>
                        <p className="hint">Add items from the menu</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Order Step 2: Review Order */}
          {orderStep === 2 && (
            <div className="order-review">
              <div className="review-card">
                <h2>Review Your Order</h2>

                <div className="order-items-review">
                  <h3>Items</h3>
                  {cart.map((item) => (
                    <div key={item._id} className="review-item">
                      <span>{item.quantity}x</span>
                      <span>{item.name}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="order-summary">
                  <div className="summary-line">
                    <span>Food Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="summary-line">
                    <span>Food Tax (5%)</span>
                    <span>₹{taxAmount}</span>
                  </div>
                  {activeB && (
                    <div className="summary-line">
                       <span>{activeB.tableNumber ? 'Table booking Fee' : 'Room Rate Fee'}</span>
                       <span>₹{bookingCost}</span>
                    </div>
                  )}
                  <div className="summary-line total" style={{ borderTop: "2px solid #333", paddingTop: "10px", marginTop: "10px" }}>
                    <span>Grand Total</span>
                    <span style={{ fontSize: "1.2rem", color: "#B08D57" }}>₹{grandTotal}</span>
                  </div>
                </div>

                  <div className="location-selection" style={{ marginTop: "20px", padding: "15px", background: "#f9f9f9", borderRadius: "10px", border: "1px solid #eee" }}>
                    {!hasBookings ? (
                      <div className="no-bookings-overlay" style={{ textAlign: "center", padding: "10px 0" }}>
                         <p style={{ color: "#d32f2f", fontWeight: "bold", fontSize: "15px", marginBottom: "12px" }}>⚠️ Please book a room or table before ordering food.</p>
                         <button 
                            className="btn-primary" 
                            style={{ padding: "10px 20px", width: "auto" }}
                            onClick={() => navigate("/customer-hub")}
                         >
                            Go to Booking
                         </button>
                      </div>
                    ) : ( 
                     <>
                      <h3 style={{ fontSize: "16px", marginBottom: "10px", color: "#333" }}>Where should we serve your order?</h3>
                    <div className="location-type-select" style={{ marginBottom: "12px" }}>
                      <label style={{ fontSize: "13px", fontWeight: "600", color: "#555", display: "block", marginBottom: "6px" }}>Service Destination:</label>
                      <select 
                        value={locationType} 
                        onChange={(e) => { setLocationType(e.target.value); setSmartInputValue(""); setSelectedLocation(""); }}
                        style={{ width: "100%", padding: "11px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "14px", background: "white", cursor: "pointer" }}
                      >
                        <option value="table">Table</option>
                        <option value="room">Room</option>
                      </select>
                    </div>

                      <div style={{ position: "relative", marginBottom: "10px" }}>
                        <input 
                           type="text" 
                           placeholder={locationType === "table" ? 'Enter Table # (Try typing "my table")' : 'Enter Room # (Try typing "my room")'}
                           value={smartInputValue}
                           onChange={handleSmartInputChange}
                           style={{ width: "100%", padding: "10px 12px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "14px", boxSizing: "border-box" }}
                        />
                      </div>

                      <p style={{ margin: "5px 0", fontSize: "11px", color: "#666" }}>Or select from direct active setups below:</p>
                      
                      <select 
                        value={selectedLocation} 
                        onChange={(e) => { setSelectedLocation(e.target.value); setSmartInputValue(e.target.value); }}
                        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #ddd", fontSize: "14px" }}
                      >
                        <option value="">-- Select {locationType === "table" ? "Table" : "Room"} --</option>
                        {locationType === "table" ? (
                          tables.map(t => (
                            <option key={t._id} value={t.tableNumber}>Table #{t.tableNumber} - {t.title}</option>
                          ))
                        ) : (
                          rooms.map(r => (
                            <option key={r._id} value={r.roomNumber}>Room #{r.roomNumber} ({r.category})</option>
                          ))
                        )}
                      </select>
                     </>
                    )}
                  </div>

                <div className="order-notes">
                  <p>
                    Your order will be prepared and served to your table. Please
                    inform the staff if you have any dietary restrictions.
                  </p>
                </div>

                <div className="button-group">
                  <button
                    className="btn-secondary"
                    onClick={() => setOrderStep(1)}
                  >
                    Back to Menu
                  </button>
                  <button
                    className="btn-primary"
                    onClick={handleConfirmOrder}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "Confirm Order"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Order Step 3: UPI QR Payment */}
          {orderStep === 3 && (
            <div className="order-payment">
              <div className="payment-card-order">
                <h2>Scan & Pay via UPI</h2>

                <div className="payment-summary">
                  <div className="summary-item">
                    <span>Food Items</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="summary-item">
                    <span>Tax</span>
                    <span>₹{taxAmount}</span>
                  </div>
                  {activeB && (
                    <div className="summary-item">
                       <span>{activeB.tableNumber ? 'Table Fee' : 'Room Rate'}</span>
                       <span>₹{bookingCost}</span>
                    </div>
                  )}
                  <div className="divider" style={{ margin: "10px 0", borderTop: "1px dashed #ddd" }}></div>
                  <div className="summary-item total">
                    <span>Grand Total</span>
                    <span className="amount" style={{ fontSize: "1.25rem", color: "#d97706" }}>₹{grandTotal}</span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", padding: "20px", background: "white", borderRadius: "12px", border: "2px solid #e2e8f0", marginTop: "16px" }}>
                  <p style={{ margin: 0, fontWeight: "600", color: "#1a2e44", fontSize: "14px" }}>Scan QR to pay ₹{grandTotal}</p>
                  <QRCodeCanvas
                    value={`upi://pay?pa=merchant@upi&pn=NisriSuites&am=${grandTotal}&cu=INR&tn=FoodOrder`}
                    size={200}
                    bgColor="#ffffff"
                    fgColor="#1a2e44"
                    level="H"
                    style={{ borderRadius: "8px", padding: "8px", border: "1px solid #e2e8f0" }}
                  />
                  <p style={{ fontSize: "12px", color: "#718096", margin: 0 }}>Use any UPI app (GPay, PhonePe, Paytm) to scan</p>
                </div>

                <div className="button-group">
                  <button
                    className="btn-secondary"
                    onClick={() => setOrderStep(2)}
                    disabled={isProcessing}
                  >
                    Back
                  </button>
                  <button
                    className="btn-primary"
                    onClick={handlePayment}
                    disabled={isProcessing}
                    style={{ background: "#28a745", border: "none" }}
                  >
                    {isProcessing ? "Processing..." : `✓ Done — Payment Done`}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Order Step 4: Success */}
          {orderStep === 4 && (
            <div className="order-success">
              <div className="success-card-order">
                <div className="success-icon">
                  <svg
                    width="80"
                    height="80"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>

                <h2>Order Confirmed!</h2>
                <p className="success-text">
                  Your order has been placed successfully. Your food will be
                  prepared and served to your table shortly.
                </p>

                <div className="order-confirmation">
                  <div className="confirm-detail">
                    <span className="label">Location</span>
                    <span className="value" style={{ fontWeight: "700", color: "#B08D57" }}>
                       {selectedLocation ? `${locationType === "room" ? "Room" : "Table"} #${selectedLocation}` : localStorage.getItem("currentBookingId") || "Assigned"}
                    </span>
                  </div>
                  <div className="confirm-detail">
                    <span className="label">Estimated Delivery</span>
                    <span className="value">20-30 mins</span>
                  </div>
                  <div className="confirm-detail">
                    <span className="label">Food Bill</span>
                    <span className="value">₹{totalAmount}</span>
                  </div>
                  {(() => {
                     const currentId = localStorage.getItem("currentBookingId");
                     const activeB = userBookings.find(b => b.bookingId === currentId || b._id === currentId);
                     
                     if (activeB) {
                       const nights = activeB.checkInDate && activeB.checkOutDate 
                         ? Math.max(1, Math.floor((new Date(activeB.checkOutDate) - new Date(activeB.checkInDate)) / (1000 * 60 * 60 * 24))) 
                         : 1;
                       const bookingCost = activeB.totalAmount || (nights * (activeB.price || 500)); 
                       
                       return (
                        <div className="confirm-detail" style={{ borderTop: "1px dashed #ddd", paddingTop: "10px", marginTop: "5px" }}>
                          <span className="label" style={{ fontWeight: "bold" }}>Combined Bill</span>
                          <span className="value" style={{ fontWeight: "bold", fontSize: "16px", color: "#B08D57" }}>₹{totalAmount + bookingCost}</span>
                        </div>
                       )
                     }
                  })()}
                </div>

                <div className="ordered-items-success" style={{ padding: "15px", background: "#fcfcfc", borderRadius: "8px", border: "1px solid #f1f1f1", marginTop: "20px", marginBottom: "20px" }}>
                   <p style={{ margin: "0 0 8px", fontWeight: "600", fontSize: "13px", color: "#555" }}>Ordered Items:</p>
                   {cart.map(item => (
                     <div key={item._id} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#444", marginBottom: "4px" }}>
                        <span>{item.name} x {item.quantity}</span>
                        <span>₹{item.price * item.quantity}</span>
                     </div>
                   ))}
                </div>

                <div className="next-action">
                  <p>A staff member will deliver your order to your table.</p>
                  <p className="hint">
                    Thank you for dining with us! Enjoy your meal!
                  </p>
                </div>

                <div className="button-group">
                  <button className="btn-primary" onClick={handleBrowseMore}>
                    Order More Items
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .page-wrapper {
          padding-top: 20px;
        }
      `}</style>
    </>
  );
}

export default RestaurantMenu;
