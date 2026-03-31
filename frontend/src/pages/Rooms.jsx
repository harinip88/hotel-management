import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { QRCodeCanvas } from "qrcode.react";

const AMENITIES = [
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
        <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
        <line x1="12" y1="20" x2="12.01" y2="20"></line>
      </svg>
    ),
    name: "High Speed Wifi",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 4v16"></path>
        <path d="M4 4v16"></path>
        <path d="M4 12h16"></path>
      </svg>
    ),
    name: "Air Conditioning",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect>
        <polyline points="17 2 12 7 7 2"></polyline>
      </svg>
    ),
    name: "Smart TV",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="4" width="14" height="16" rx="2"></rect>
        <line x1="9" y1="9" x2="11" y2="9"></line>
        <line x1="9" y1="13" x2="11" y2="13"></line>
        <line x1="15" y1="9" x2="15" y2="15"></line>
      </svg>
    ),
    name: "Lift Access",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M9 17V7h4a3 3 0 0 1 0 6H9"></path>
      </svg>
    ),
    name: "Free Parking",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 16v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1"></path>
        <rect x="2" y="6" width="20" height="10" rx="2" ry="2"></rect>
        <path d="M12 2v4"></path>
      </svg>
    ),
    name: "Dedicated Workspace",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="4" width="16" height="16" rx="2"></rect>
      </svg>
    ),
    name: "Hair Dryer",
  },
  {
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#222"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="8" width="16" height="12" rx="2"></rect>
        <path d="M16 8V6a4 4 0 0 0-8 0v2"></path>
      </svg>
    ),
    name: "Luggage Storage",
  },
];

function Rooms() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [currentType, setCurrentType] = useState("single");
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOutTime, setCheckOutTime] = useState("11:00");
  const [guestsCount, setGuestsCount] = useState(1);
  const [bookingStep, setBookingStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [userBookedRooms, setUserBookedRooms] = useState({});
  const [bookedRoomsList, setBookedRoomsList] = useState([]);
  const [showFoodPrompt, setShowFoodPrompt] = useState(true);

  useEffect(() => {
    fetchRooms();
    fetchUserBookedRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await fetch("/api/rooms");
      const data = await response.json();
      if (data.rooms) {
        setRooms(data.rooms);
      }
    } catch (err) {
      console.error("Error fetching rooms:", err);
    }
  };

  const fetchUserBookedRooms = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const response = await fetch("/api/rooms");
      const data = await response.json();
      if (data.rooms) {
        const userBooked = data.rooms.filter(
          (r) => r.bookedBy === userId || r.bookedBy === String(userId),
        );
        const bookedByType = {};
        userBooked.forEach((room) => {
          bookedByType[room.type] = (bookedByType[room.type] || 0) + 1;
        });
        setUserBookedRooms(bookedByType);
        setBookedRoomsList(userBooked);
      }
    } catch (err) {
      console.error("Error fetching booked rooms:", err);
    }
  };

  const hasBookedThisType = () => {
    return userBookedRooms[currentType] > 0;
  };

  // Filter rooms of the selected type
  const filteredRooms = rooms.filter((r) => r.category === currentType);

  // Pick the first available room for displaying deep details, or fallback to mock listing details
  const currentRoom =
    filteredRooms.length > 0
      ? filteredRooms[0]
      : {
          title:
            currentType === "single"
              ? "Premium Single Suite"
              : "Luxury Double Suite",
          location: "Bengaluru, India",
          price: currentType === "single" ? 2500 : 4000,
          guestsCount: currentType === "single" ? 2 : 4,
          bedrooms: currentType === "single" ? 1 : 2,
          beds: currentType === "single" ? 1 : 2,
          bathrooms: currentType === "single" ? 1 : 2,
          rating: 4.92,
          reviewsCount: 124,
          description: `Experience the finest level of comfort in our ${currentType === "single" ? "Premium Single Suite" : "Luxury Double Suite"}. Centrally located, featuring stunning city views layout borders layouts correctly backwards smoothly loaded set triggers backwards correctly.`,
          images:
            currentType === "single"
              ? ["/image/single-room.png"]
              : ["/image/double-room.png"],
        };

  const nights =
    fromDate && toDate
      ? Math.max(
          1,
          Math.floor(
            (new Date(toDate) - new Date(fromDate)) / (1000 * 60 * 60 * 24),
          ),
        )
      : 0;
  const basePrice = nights * currentRoom.price;
  const serviceFee = Math.floor(basePrice * 0.1);
  const taxes = Math.floor(basePrice * 0.05);
  const totalAmount = basePrice + serviceFee + taxes;

  const handleBooking = () => {
    if (!fromDate || !toDate) {
      toast.error("Please select stay dates.");
      return;
    }
    setBookingStep(2);
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    const userId = localStorage.getItem("userId") || "guest";

    try {
      if (currentRoom._id) {
        const response = await fetch("/api/rooms/book", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: userId,
            roomId: currentRoom._id,
            checkInDate: fromDate,
            checkOutDate: toDate,
            guests: guestsCount,
            specialRequests: "None",
          }),
        });

        const data = await response.json();
        if (!data.success) throw new Error(data.message || "Failed booking");
        
        // Save current booking id for combined calculations down the line
        if (data.booking && data.booking.bookingId) {
           localStorage.setItem("currentBookingId", data.booking.bookingId);
        }
      }

      setTimeout(() => {
        setIsProcessing(false);
        setBookingStep(4);
        setShowFoodPrompt(true); // Reset for visual
        toast.success("Booking Confirmed Successfully!");
      }, 1000);
    } catch (e) {
      console.error(e);
      setIsProcessing(false);
      toast.error("Error confirmed booking.");
    }
  };

  return (
    <>
      <Navbar showBackButton={true} backLink="/customer-hub" />
      <div className="page-wrapper">
        <div className="airbnb-viewport">
          {/* Category Toggle Bar */}
          <div
            className="spec-navbar"
            style={{ position: "static", marginBottom: "0" }}
          >
            <div className="cat-toggles">
              <button
                className={currentType === "single" ? "active" : ""}
                onClick={() => {
                  setCurrentType("single");
                  setBookingStep(1);
                }}
              >
                Single Suites
              </button>
              <button
                className={currentType === "double" ? "active" : ""}
                onClick={() => {
                  setCurrentType("double");
                  setBookingStep(1);
                }}
              >
                Double Suites
              </button>
            </div>
          </div>

          <div className="main-scrollable">
            {bookingStep === 1 && (
              <div className="listing-layout">
                {/* 1. Image Gallery with 360 viewer as primary */}
                <div className="gallery-section">
                  <div className="gallery-title-box">
                    <h1 className="room-headline">
                      {currentRoom.title ||
                        (currentType === "single"
                          ? "Premium Single Suite"
                          : "Luxury Double Suite")}
                    </h1>
                    <div className="sub-header">
                      <span>★ {currentRoom.rating || 4.9}</span> ·{" "}
                      <span>{currentRoom.reviewsCount || 100} reviews</span> ·{" "}
                      <span>{currentRoom.location || "Bengaluru, India"}</span>
                    </div>
                  </div>

                  <div className="gallery-grid">
                    <div className="primary-img">
                      {currentRoom.image &&
                      (currentRoom.image.includes("momento360") ||
                        currentRoom.image.includes("iframe")) ? (
                        <iframe
                          src={currentRoom.image}
                          allowFullScreen={true}
                          style={{
                            width: "100%",
                            height: "100%",
                            border: "none",
                            borderRadius: "12px",
                          }}
                          title="Suite 360 View"
                        ></iframe>
                      ) : (
                        <img
                          src={
                            currentRoom.image ||
                            `/image/${currentType === "single" ? "single-room" : "double-room"}.png`
                          }
                          alt="Room Main"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="content-sidebar-grid">
                  <div className="details-col">
                    <div className="host-card">
                      <div className="host-text">
                        <h2>Entire suite hosted by Nisri Suites</h2>
                        <p>
                          {currentRoom.guestsCount || 2} guests ·{" "}
                          {currentRoom.bedrooms || 1} bedroom ·{" "}
                          {currentRoom.beds || 1} bed ·{" "}
                          {currentRoom.bathrooms || 1} bathroom
                        </p>
                      </div>
                      <div className="host-avatar">N</div>
                    </div>

                    <div className="description-block">
                      <p
                        className={`desc-paragraph ${isDescExpanded ? "expanded" : ""}`}
                      >
                        {currentRoom.description ||
                          "Welcome to the absolute premium suites loaded full automation description nodes thresholds correctly backwards fully properly backward."}
                      </p>
                      <button
                        className="btn-show-more"
                        onClick={() => setIsDescExpanded(!isDescExpanded)}
                      >
                        {isDescExpanded ? "Show less" : "Show more"}
                      </button>
                    </div>

                    <div className="amenities-block">
                      <h3>What this place offers</h3>
                      <div className="amenities-grid">
                        {AMENITIES.map((amt, idx) => (
                          <div className="amt-item" key={idx}>
                            <span className="amt-icon">{amt.icon}</span>
                            <span className="amt-name">{amt.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="sidebar-col">
                    <div className="reserve-card sticky">
                      <div className="card-header">
                        <div className="card-price">
                          ₹{currentRoom.price} <span>/ night</span>
                        </div>
                        <div className="card-rating">
                          ★ {currentRoom.rating || 4.9}
                        </div>
                      </div>
                      <div className="card-inputs">
                        <div className="date-inputs">
                          <div className="d-group">
                            <label>CHECK-IN DATE</label>
                            <input
                              type="date"
                              value={fromDate}
                              onChange={(e) => setFromDate(e.target.value)}
                              min={new Date().toISOString().split("T")[0]}
                            />
                          </div>
                          <div className="d-group">
                            <label>CHECK-OUT DATE</label>
                            <input
                              type="date"
                              value={toDate}
                              onChange={(e) => setToDate(e.target.value)}
                              min={
                                fromDate ||
                                new Date().toISOString().split("T")[0]
                              }
                            />
                          </div>
                        </div>
                        <div className="check-grid">
                          <div className="ch-box">
                            <label>CHECK-IN TIME</label>
                            <input
                              type="time"
                              value={checkInTime}
                              onChange={(e) => setCheckInTime(e.target.value)}
                            />
                          </div>
                          <div className="ch-box">
                            <label>CHECK-OUT TIME</label>
                            <input
                              type="time"
                              value={checkOutTime}
                              onChange={(e) => setCheckOutTime(e.target.value)}
                            />
                          </div>
                        </div>
                        <br></br>
                        <div className="guests-box border-top">
                          <label>GUESTS</label>
                          <select
                            value={guestsCount}
                            onChange={(e) =>
                              setGuestsCount(parseInt(e.target.value))
                            }
                          >
                            <option value={1}>1 Guest</option>
                            <option value={2}>2 Guests</option>
                            {currentType === "double" && (
                              <option value={3}>3 Guests</option>
                            )}
                            {currentType === "double" && (
                              <option value={4}>4 Guests</option>
                            )}
                          </select>
                        </div>
                      </div>
                      <button
                        className="btn-reserve"
                        onClick={handleBooking}
                        disabled={
                          currentRoom.status === "booked" &&
                          !hasBookedThisType()
                        }
                      >
                        {currentRoom.status === "booked" && !hasBookedThisType()
                          ? "Already Reserved"
                          : hasBookedThisType()
                            ? `Book another ${currentType} room (${userBookedRooms[currentType]} booked)`
                            : "Reserve"}
                      </button>
                      <p className="not-charged">You won't be charged yet</p>

                      {nights > 0 && (
                        <div className="price-breakdown">
                          <div className="p-row">
                            <span>
                              ₹{currentRoom.price} x {nights} nights
                            </span>
                            <span>₹{basePrice}</span>
                          </div>
                          <div className="p-row">
                            <span>Service fee</span>
                            <span>₹{serviceFee}</span>
                          </div>
                          <div className="p-row">
                            <span>Taxes</span>
                            <span>₹{taxes}</span>
                          </div>
                          <div className="p-row total border-top">
                            <span>Total</span>
                            <span>₹{totalAmount}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {bookingStep === 2 && (
              <div className="checkout-viewport">
                <div className="checkout-card">
                  <h2>Confirm and pay</h2>
                  <div className="p-layout">
                    <div className="c-details">
                      <h3>Your trip</h3>
                      <div className="c-item">
                        <h4>Dates</h4>
                        <p>
                          {fromDate} to {toDate} ({nights} nights)
                        </p>
                      </div>
                      <div className="c-item">
                        <h4>Arrive & Leave</h4>
                        <p>
                          {checkInTime} - {checkOutTime}
                        </p>
                      </div>
                      <div className="c-item">
                        <h4>Guests</h4>
                        <p>{guestsCount} Guests</p>
                      </div>
                      <button
                        className="btn-reserve"
                        onClick={() => setBookingStep(3)}
                        style={{ marginTop: "20px" }}
                      >
                        Continue to Payment
                      </button>
                    </div>
                    <div className="c-summary">
                      <div className="sum-box">
                        <h4>Price Details</h4>
                        <div className="p-row">
                          <span>Base Rate</span>
                          <span>₹{basePrice}</span>
                        </div>
                        <div className="p-row">
                          <span>Service Fee</span>
                          <span>₹{serviceFee}</span>
                        </div>
                        <div className="p-row">
                          <span>Taxes</span>
                          <span>₹{taxes}</span>
                        </div>
                        <div className="p-row total border-top">
                          <span>Total Amount</span>
                          <span>₹{totalAmount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {bookingStep === 3 && (
              <div className="checkout-viewport">
                <div className="checkout-card" style={{ maxWidth: "500px" }}>
                  <h2>Scan & Pay via UPI</h2>
                  <div style={{ background: "#f8f9fa", borderRadius: "10px", padding: "16px", marginBottom: "20px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                      <span>Room ({currentType})</span>
                      <span>₹{basePrice}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                      <span>Service Fee</span>
                      <span>₹{serviceFee}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                      <span>Taxes</span>
                      <span>₹{taxes}</span>
                    </div>
                    <hr style={{ margin: "10px 0", borderColor: "#e2e8f0" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "700" }}>
                      <span>Total Payable</span>
                      <span style={{ color: "#B08D57", fontSize: "18px" }}>₹{totalAmount}</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", padding: "20px", background: "white", borderRadius: "12px", border: "2px solid #e2e8f0" }}>
                    <p style={{ margin: 0, fontWeight: "600", color: "#1a2e44", fontSize: "14px" }}>Scan QR to pay ₹{totalAmount}</p>
                    <QRCodeCanvas
                      value={`upi://pay?pa=merchant@upi&pn=NisriSuites&am=${totalAmount}&cu=INR&tn=RoomBooking`}
                      size={200}
                      bgColor="#ffffff"
                      fgColor="#1a2e44"
                      level="H"
                      style={{ borderRadius: "8px", padding: "8px", border: "1px solid #e2e8f0" }}
                    />
                    <p style={{ fontSize: "12px", color: "#718096", margin: 0 }}>Use any UPI app (GPay, PhonePe, Paytm) to scan</p>
                  </div>

                  <button
                    className="btn-reserve"
                    onClick={handlePayment}
                    style={{ marginTop: "20px", display: "flex", justifyContent: "center", alignItems: "center", background: "#28a745" }}
                  >
                    {isProcessing ? <div className="spinner"></div> : "✓ Done — Payment Done"}
                  </button>
                </div>
              </div>
            )}

            {bookingStep === 4 && (
              <div className="checkout-viewport">
                <div className="success-banner">
                  <span className="success-icon">
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#28a745"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  </span>
                  <h2>Booking Confirmed!</h2>
                  <p>
                    Your stay inside {currentRoom.title || "Suite"} is locked
                    in.
                  </p>

                  {showFoodPrompt ? (
                    <div className="food-prompt-card" style={{ marginTop: "25px", padding: "20px", background: "#f8f9fa", borderRadius: "12px", border: "1px solid #e2e8f0", width: "100%", maxWidth: "450px" }}>
                       <p style={{ fontWeight: "600", color: "#1a2e44", fontSize: "16px", marginBottom: "15px" }}>Do you want to order food to your suite?</p>
                       <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                          <button 
                            className="btn-reserve" 
                            style={{ background: "#28a745", padding: "10px 24px" }}
                            onClick={() => {
                              // Use the latest booked room data if saved/available
                              navigate("/restaurant-menu");
                            }}
                          >
                            Yes, Order Food
                          </button>
                          <button 
                            className="btn-reserve" 
                            style={{ background: "#6c757d", padding: "10px 24px" }}
                            onClick={() => setShowFoodPrompt(false)}
                          >
                            No, Thanks
                          </button>
                       </div>
                    </div>
                  ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: "15px",
                      marginTop: "20px",
                      justifyContent: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      className="btn-reserve"
                      style={{ width: "200px" }}
                      onClick={() => {
                        setBookingStep(1);
                        setFromDate("");
                        setToDate("");
                        fetchUserBookedRooms();
                        toast.success("Ready to book another room!");
                      }}
                    >
                      ➕ Book Another Room
                    </button>
                    <button
                      className="btn-reserve"
                      style={{ width: "200px", background: "#6c757d" }}
                      onClick={() => navigate("/customer-hub")}
                    >
                      ✓ Return to Hub
                    </button>
                  </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap');
            
            .airbnb-viewport {
              height: 100vh;
              display: flex;
              flex-direction: column;
              background-color: white;
            }
            .spec-navbar {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 15px 40px;
              border-bottom: 1px solid #ebebeb;
            }
            .nav-logo img {
              height: 35px;
              cursor: pointer;
            }
            .cat-toggles {
              display: flex;
              justify-content: center; /* centers horizontally */
              align-items: center;
              background-color: #f1f3f5;
              padding: 4px;
              border-radius: 30px;
              width: fit-content;
              margin: 0 auto; /* centers the whole block */
            }

            .cat-toggles button {
              border: none;
              padding: 10px 24px;
              border-radius: 20px;
              font-size: 13px;
              font-weight: 700;
              cursor: pointer;
              background: transparent;
            }

            .cat-toggles button.active {
              background-color: #1a2e44;
              color: white;
            }
              
            .back-link-hub {
              background: transparent;
              border: none;
              font-weight: 600;
              cursor: pointer;
              color: #4a5568;
            }

            .main-scrollable {
              flex: 1;
              overflow-y: auto;
              padding-bottom: 80px;
            }
            .listing-layout {
              max-width: 1120px;
              margin: 0 auto;
              padding: 24px 40px;
            }

            .gallery-title-box {
              margin-bottom: 24px;
            }
            .room-headline {
              font-size: 26px;
              font-weight: 700;
              margin: 0;
            }
            .sub-header {
              font-size: 14px;
              color: #222;
              margin-top: 5px;
            }

            .gallery-grid {
              width: 100%;
              height: 500px;
              border-radius: 12px;
              overflow: hidden;
              position: relative;
            }
            .primary-img {
              width: 100%;
              height: 100%;
            }
            .primary-img img,
            .secondary-grid img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
            .secondary-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              grid-template-rows: 1fr 1fr;
              gap: 8px;
              position: relative;
            }
            .btn-all-photos {
              position: absolute;
              bottom: 20px;
              right: 20px;
              background: white;
              border: 1px solid #222;
              padding: 7px 15px;
              border-radius: 8px;
              font-size: 12px;
              font-weight: 600;
              cursor: pointer;
            }

            .content-sidebar-grid {
              display: grid;
              grid-template-columns: 7fr 4fr;
              gap: 60px;
              margin-top: 40px;
            }
            .host-card {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-bottom: 24px;
              border-bottom: 1px solid #ebebeb;
            }
            .host-avatar {
              width: 44px;
              height: 44px;
              border-radius: 50%;
              background-color: #1a2e44;
              color: white;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 800;
              font-size: 18px;
            }

            .description-block {
              padding: 32px 0;
              border-bottom: 1px solid #ebebeb;
            }
            .desc-paragraph {
              font-size: 16px;
              color: #222;
              line-height: 1.6;
              max-height: 75px;
              overflow: hidden;
            }
            .desc-paragraph.expanded {
              max-height: 600px;
            }
            .btn-show-more {
              background: transparent;
              border: none;
              text-decoration: underline;
              font-weight: 600;
              margin-top: 10px;
              cursor: pointer;
            }

            .amenities-block {
              padding: 32px 0;
              border-bottom: 1px solid #ebebeb;
            }
            .amenities-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
            }
            .amt-item {
              display: flex;
              align-items: center;
              gap: 12px;
            }

            .calendar-block {
              padding: 32px 0;
            }
            .date-inputs {
              display: flex;
              gap: 15px;
              margin-top: 15px;
            }
            .d-group {
              display: flex;
              flex-direction: column;
              gap: 5px;
              flex: 1;
            }
            .d-group input {
              padding: 10px;
              border: 1px solid #ccc;
              border-radius: 8px;
            }

            .reserve-card {
              background: white;
              border: 1px solid #e8e8e8;
              border-radius: 16px;
              padding: 28px;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
              position: sticky;
              top: 30px;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
            }
            .card-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 28px;
              padding-bottom: 20px;
              border-bottom: 1px solid #f0f0f0;
            }
            .card-price {
              font-size: 24px;
              font-weight: 700;
              color: #1a2e44;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
            }
            .card-price span {
              font-size: 15px;
              font-weight: 400;
              color: #8a8a8a;
            }

            .card-inputs {
              display: flex;
              flex-direction: column;
              gap: 0;
              margin-bottom: 24px;
            }
            .date-inputs {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
              margin-bottom: 20px;
            }
            .d-group {
              display: flex;
              flex-direction: column;
              gap: 8px;
            }
            .d-group label {
              font-size: 11px;
              font-weight: 600;
              color: #5a5a5a;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
            }
            .d-group input {
              padding: 12px 14px;
              border: 1.5px solid #e0e0e0;
              border-radius: 8px;
              font-size: 14px;
              transition: all 0.2s;
              background: #fafafa;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
            }
            .d-group input:focus {
              outline: none;
              border-color: #1a2e44;
              background: white;
            }
            .check-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
            }
            .ch-box {
              padding: 14px;
              background: #fafafa;
              border-radius: 8px;
              border: 1.5px solid #e0e0e0;
              transition: all 0.2s;
            }
            .ch-box:hover {
              border-color: #d0d0d0;
            }
            .ch-box label,
            .guests-box label {
              font-size: 11px;
              font-weight: 600;
              color: #5a5a5a;
              margin-bottom: 8px;
              margin-top: 4px;
              display: block;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
            }
            .ch-box input,
            .guests-box select {
              border: none;
              width: 100%;
              outline: none;
              background: transparent;
              font-size: 15px;
              font-weight: 500;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
              color: #1a2e44;
            }
            .guests-box {
              padding: 14px;
              background: #fafafa;
              border-radius: 8px;
              border: 1.5px solid #e0e0e0;
            }

            .btn-reserve {
              width: 100%;
              background: linear-gradient(135deg, #e61e4d 0%, #d70466 100%);
              color: white;
              border: none;
              padding: 16px 18px;
              border-radius: 10px;
              font-size: 16px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.3s ease;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
              margin-top: 8px;
            }
            .btn-reserve:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 16px rgba(230, 30, 77, 0.3);
            }
            .btn-reserve:active {
              transform: translateY(0);
            }
            .not-charged {
              text-align: center;
              font-size: 12px;
              color: #8a8a8a;
              margin-top: 12px;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
            }

            .price-breakdown {
              margin-top: 24px;
              padding-top: 20px;
              border-top: 1px solid #f0f0f0;
              display: flex;
              flex-direction: column;
              gap: 14px;
            }
            .p-row {
              display: flex;
              justify-content: space-between;
              font-size: 14px;
              color: #5a5a5a;
              font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
              font-weight: 500;
            }
            .p-row.total {
              font-weight: 700;
              font-size: 16px;
              margin-top: 10px;
              padding-top: 14px;
              border-top: 2px solid #e0e0e0;
              color: #1a2e44;
            }

            .checkout-viewport {
              display: flex;
              justify-content: center;
              align-items: center;
              padding: 60px 40px;
            }
            .checkout-card {
              background: white;
              border: 1px solid #ddd;
              border-radius: 12px;
              padding: 30px;
              max-width: 800px;
              width: 100%;
            }
            .p-layout {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 30px;
              margin-top: 20px;
            }
            .sum-box {
              border: 1px solid #ddd;
              border-radius: 12px;
              padding: 20px;
            }

            .spinner {
              width: 20px;
              height: 20px;
              border: 2px solid white;
              border-top-color: transparent;
              border-radius: 50%;
              animation: spin 0.8s linear infinite;
            }
            @keyframes spin {
              to {
                transform: rotate(360deg);
              }
            }

            @media (max-width: 900px) {
              .content-sidebar-grid {
                grid-template-columns: 1fr;
              }
              .gallery-grid {
                height: 320px;
              }
              .reserve-card {
                padding: 24px;
              }
              .date-inputs {
                grid-template-columns: 1fr 1fr;
              }
            }
          `}</style>
        </div>
      </div>
    </>
  );
}

export default Rooms;
