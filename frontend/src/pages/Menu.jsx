import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";

function Menu() {
  const navigate = useNavigate();
  const [tableNum, setTableNum] = useState(null);
  const [menuData, setMenuData] = useState({});
  const [cart, setCart] = useState([]);
  const [addingId, setAddingId] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [bookingDate, setBookingDate] = useState("");
  const [bookingGuests, setBookingGuests] = useState("");

  useEffect(() => {
    const link1 = document.createElement("link");
    link1.rel = "stylesheet";
    link1.href = "/css/rooms-style.css";
    const link2 = document.createElement("link");
    link2.rel = "stylesheet";
    link2.href = "/css/menu.css";
    document.head.append(link1, link2);
    document.body.classList.add("admin-body");

    const storedTableNum = localStorage.getItem("currentTable");
    const storedBookingDate = localStorage.getItem("bookingDate");
    const storedBookingGuests = localStorage.getItem("bookingGuests");
    if (!storedTableNum) {
      navigate("/tables");
    } else {
      setTableNum(storedTableNum);
      if (storedBookingDate) setBookingDate(storedBookingDate);
      if (storedBookingGuests) setBookingGuests(storedBookingGuests);
    }

    const fetchMenu = async () => {
      try {
        const res = await fetch("/api/menu");
        if (res.ok) {
          const data = await res.json();
          setMenuData(data.menuData || {});
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchMenu();

    return () => {
      document.head.removeChild(link1);
      document.head.removeChild(link2);
      document.body.classList.remove("admin-body");
    };
  }, [navigate]);

  const updateInput = (id, change) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      const newVal = current + change;
      return { ...prev, [id]: newVal < 0 ? 0 : newVal };
    });
  };

  const addToCart = (item) => {
    const quantity = quantities[item.id] || 0;
    if (quantity === 0) return toast.error("Please select a quantity first.");

    setCart((prevCart) => {
      const newCart = [...prevCart];
      const existingIndex = newCart.findIndex((i) => i.id === item.id);
      if (existingIndex > -1) {
        newCart[existingIndex].quantity += quantity;
      } else {
        newCart.push({ ...item, ...{ quantity: parseInt(quantity) } });
      }
      return newCart;
    });

    setQuantities((prev) => ({ ...prev, [item.id]: 0 }));

    setAddingId(item.id);
    setTimeout(() => setAddingId(null), 1000);
  };

  const removeItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const submitOrder = async () => {
    if (cart.length === 0) return toast.error("Your selection is empty.");

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: Date.now(),
          table: tableNum,
          items: cart,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: "pending",
        }),
      });
      await fetch("/api/tables/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableNumber: tableNum }),
      });

      toast.success("Thank you! Your order has been sent to the kitchen.", {
        duration: 4000,
      });
      localStorage.removeItem("currentTable");
      navigate("/customer-hub");
    } catch (err) {
      console.error(err);
      toast.error("Error submitting order.");
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <Navbar showBackButton={false} backLink="/tables" />
      <div className="page-wrapper">
        {/* Booking Details Section */}
        <div
          style={{
            background: "var(--navy)",
            color: "white",
            padding: "18px 8% 10px 8%",
            textAlign: "left",
            borderRadius: "0 0 12px 12px",
            marginBottom: "18px",
          }}
        >
          <div
            style={{
              fontSize: "1.1rem",
              fontWeight: "bold",
              marginBottom: "4px",
            }}
          >
            Table Reservation Details
          </div>
          <div style={{ fontSize: "0.95rem", fontWeight: "500" }}>
            Table: <span style={{ color: "#FFD700" }}>#{tableNum || "?"}</span>
            {bookingDate && (
              <>
                &nbsp;|&nbsp; Date:{" "}
                <span style={{ color: "#FFD700" }}>{bookingDate}</span>
              </>
            )}
            {bookingGuests && (
              <>
                &nbsp;|&nbsp; Guests:{" "}
                <span style={{ color: "#FFD700" }}>{bookingGuests}</span>
              </>
            )}
          </div>
        </div>

        <header className="filter-section">
          <h1 className="filter-label">Nisri Bites Menu</h1>
          <p
            style={{
              textAlign: "center",
              color: "#888",
              textTransform: "uppercase",
              fontSize: "0.75rem",
              letterSpacing: "3px",
              marginTop: "-10px",
            }}
          >
            A Premium Culinary Selection
          </p>
        </header>

        <main
          className="menu-layout"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 380px",
            gap: "40px",
            padding: "20px 8% 80px",
          }}
        >
          <section id="menu-container" style={{ display: "block" }}>
            {Object.entries(menuData).map(([category, items]) => (
              <React.Fragment key={category}>
                <h2 className="menu-category-header">{category}</h2>
                <div className="menu-category-items">
                  {items.map((item) => {
                    const qty = quantities[item.id] || 0;
                    return (
                      <div key={item.id} className="menu-item">
                        <div
                          style={{
                            width: "100%",
                            height: "180px",
                            marginBottom: "10px",
                            background: "#f0f0f0",
                            borderRadius: "5px",
                            overflow: "hidden",
                          }}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `https://placehold.co/300x180/1A2E44/ffffff?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                        </div>
                        <div className="item-name">{item.name}</div>
                        <div className="item-description">{item.desc}</div>
                        <div className="item-price">₹{item.price}</div>
                        <div className="quantity-control">
                          <button
                            className="quantity-btn"
                            onClick={() => updateInput(item.id, -1)}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            className="quantity-input"
                            value={qty}
                            readOnly
                          />
                          <button
                            className="quantity-btn"
                            onClick={() => updateInput(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="add-to-cart-btn"
                          onClick={() => addToCart(item)}
                          style={
                            addingId === item.id
                              ? { background: "#27ae60" }
                              : {}
                          }
                        >
                          {addingId === item.id ? "Added ✓" : "Add to Cart"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </React.Fragment>
            ))}
          </section>

          <aside
            id="cart-section"
            className="room-card"
            style={{
              position: "sticky",
              top: "120px",
              height: "fit-content",
              opacity: 1,
              padding: "30px",
              background: "white",
              borderRadius: "20px",
            }}
          >
            <div
              className="suite-badge"
              style={{
                position: "static",
                marginBottom: "20px",
                display: "inline-block",
              }}
            >
              Your Selection
            </div>

            <div
              id="cart-items"
              style={{
                maxHeight: "400px",
                overflowY: "auto",
                marginBottom: "20px",
              }}
            >
              {cart.length === 0 ? (
                <p
                  style={{
                    textAlign: "center",
                    color: "#999",
                    padding: "20px",
                  }}
                >
                  Your cart is empty
                </p>
              ) : (
                cart.map((item, index) => (
                  <div
                    key={index}
                    className="cart-item"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 0",
                      borderBottom: "1px solid #eee",
                    }}
                  >
                    <div>
                      <strong style={{ color: "#1A2E44" }}>{item.name}</strong>
                      <br />
                      <small>
                        {item.quantity} x ₹{item.price}
                      </small>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <span style={{ fontWeight: "bold" }}>
                        ₹{item.price * item.quantity}
                      </span>
                      <button
                        onClick={() => removeItem(index)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#e74c3c",
                          cursor: "pointer",
                          fontSize: "1.2rem",
                        }}
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ borderTop: "1px dashed #ddd", paddingTop: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "25px",
                }}
              >
                <span className="total-label" style={{ fontSize: "0.8rem" }}>
                  Amount Payable
                </span>
                <span
                  className="final-price"
                  style={{ fontSize: "1.8rem", color: "var(--gold)" }}
                >
                  ₹{total}
                </span>
              </div>
              <button onClick={submitOrder} className="reserve-btn">
                Place Order
              </button>
            </div>
          </aside>
        </main>

        <footer className="cart-footer-bar">
          <div className="footer-content">
            <div className="total-display">
              <span className="total-label">Grand Total</span>
              <span className="total-amount">₹{total}</span>
            </div>
            <button
              onClick={submitOrder}
              className="reserve-btn"
              style={{ margin: 0, width: "250px" }}
            >
              Place Order
            </button>
          </div>
        </footer>
      </div>
    </>
  );
}

export default Menu;
