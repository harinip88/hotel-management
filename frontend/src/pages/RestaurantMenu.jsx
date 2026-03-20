import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import "../styles/restaurant-menu.css";

function RestaurantMenu() {
  const navigate = useNavigate();

  const [menu, setMenu] = useState({});
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [orderStep, setOrderStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
    // Load cart from localStorage
    const savedCart = localStorage.getItem("restaurantCart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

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

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Please add items to your order");
      return;
    }
    setOrderStep(2);
    setShowCart(false);
  };

  const handleConfirmOrder = () => {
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
          items: cart,
          subtotal,
        }),
      });

      const orderData = await orderResponse.json();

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
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="summary-line">
                    <span>Tax (5%)</span>
                    <span>₹{taxAmount}</span>
                  </div>
                  <div className="summary-line total">
                    <span>Total Amount</span>
                    <span>₹{totalAmount}</span>
                  </div>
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

          {/* Order Step 3: Payment */}
          {orderStep === 3 && (
            <div className="order-payment">
              <div className="payment-card-order">
                <h2>Payment</h2>

                <div className="payment-summary">
                  <div className="summary-item">
                    <span>Food Items</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="summary-item">
                    <span>Tax</span>
                    <span>₹{taxAmount}</span>
                  </div>
                  <div className="divider"></div>
                  <div className="summary-item total">
                    <span>Total</span>
                    <span className="amount">₹{totalAmount}</span>
                  </div>
                </div>

                <div className="payment-methods">
                  <h3>Select Payment Method</h3>
                  <label className="payment-method">
                    <input type="radio" name="payment" defaultChecked />
                    <span>Card Payment</span>
                  </label>
                  <label className="payment-method">
                    <input type="radio" name="payment" />
                    <span>UPI/Digital Wallet</span>
                  </label>
                  <label className="payment-method">
                    <input type="radio" name="payment" />
                    <span>Cash at Table</span>
                  </label>
                </div>

                {isProcessing && (
                  <div className="processing-indicator">
                    <div className="spinner-small"></div>
                    <p>Processing payment...</p>
                  </div>
                )}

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
                  >
                    {isProcessing ? "Processing..." : `Pay ₹${totalAmount}`}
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
                    <span className="label">Total Items</span>
                    <span className="value">{cart.length}</span>
                  </div>
                  <div className="confirm-detail">
                    <span className="label">Total Amount</span>
                    <span className="value">₹{totalAmount}</span>
                  </div>
                  <div className="confirm-detail">
                    <span className="label">Estimated Time</span>
                    <span className="value">15-20 mins</span>
                  </div>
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
