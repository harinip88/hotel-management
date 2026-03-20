import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import "../styles/restaurant-booking.css";

function Tables() {
  const navigate = useNavigate();

  // State management
  const [tables, setTables] = useState([]);
  const [bookingStep, setBookingStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookedTables, setBookedTables] = useState([]);

  // Booking form states
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("19:00");
  const [persons, setPersons] = useState("2");
  const [selectedTable, setSelectedTable] = useState(null);
  const [specialRequests, setSpecialRequests] = useState("");
  const [bookingId, setBookingId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [capacityFilter, setCapacityFilter] = useState("all");

  // Fetch tables on mount
  useEffect(() => {
    fetchTables();
    checkBookedTables();
  }, []);

  // Update booked tables when date/time changes
  useEffect(() => {
    if (bookingDate && bookingTime) {
      checkBookedTables();
    }
  }, [bookingDate, bookingTime]);

  const fetchTables = async () => {
    try {
      const response = await fetch("/api/tables");
      const data = await response.json();
      if (data.success) {
        setTables(data.tables);
      }
    } catch (err) {
      console.error("Error fetching tables:", err);
      toast.error("Error loading tables list");
    }
  };

  const checkBookedTables = async () => {
    if (!bookingDate || !bookingTime) return;
    try {
      const response = await fetch("/api/restaurant/available-tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingDate,
          bookingTime,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setBookedTables(data.bookedTableIds || []);
      }
    } catch (err) {
      console.error("Error checking availability:", err);
    }
  };

  const handleTableClick = (table) => {
    if (bookedTables.includes(table._id)) {
      toast.error(`Table ${table.tableNumber} is already booked for this time`);
      return;
    }
    setSelectedTable(table);
    setPersons(String(table.capacity));
    toast.success(
      `✓ Table ${table.tableNumber} selected (${table.capacity} seater)`,
    );
  };

  const handleProceedToBooking = () => {
    if (!bookingDate) {
      toast.error("Please select a date");
      return;
    }
    if (!bookingTime) {
      toast.error("Please select a time");
      return;
    }
    if (!persons) {
      toast.error("Please select number of guests");
      return;
    }
    if (!selectedTable) {
      toast.error("Please select a table on the floor plan");
      return;
    }

    if (bookedTables.includes(selectedTable._id)) {
      toast.error("This table just got booked. Please select another.");
      setSelectedTable(null);
      return;
    }

    if (parseInt(persons) > selectedTable.capacity) {
      toast.error(
        `Cannot book table with ${persons} guests (capacity: ${selectedTable.capacity})`,
      );
      return;
    }

    toast.success("Proceeding to confirmation...");
    setBookingStep(2);
  };

  const handleConfirmBooking = async () => {
    setIsProcessing(true);
    const userId = localStorage.getItem("userId") || "guest";

    try {
      const response = await fetch("/api/restaurant/book-table", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          tableId: selectedTable._id,
          tableNumber: selectedTable.tableNumber,
          bookingDate,
          bookingTime,
          persons: parseInt(persons),
          specialRequests,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setBookingId(data.booking.bookingId);
        setBookingStep(3);
        toast.success("Table booking confirmed!");
      }
    } catch (err) {
      console.error("Error booking table:", err);
      toast.error("Error confirming booking");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    if (!paymentMethod) {
      toast.error("Please select a payment method");
      return;
    }

    setIsProcessing(true);
    toast.loading("Processing payment...", { duration: 2500 });

    setTimeout(() => {
      setIsProcessing(false);
      setBookingStep(4);
      toast.success("✓ Payment successful! Table confirmed.");
    }, 2500);
  };

  const handleProceedToMenu = () => {
    localStorage.setItem("currentBookingId", bookingId);
    navigate("/restaurant-menu");
  };

  const handleBookAnotherTable = () => {
    setBookingStep(1);
    setSelectedTable(null);
    setBookingDate("");
    setBookingTime("19:00");
    setPersons("2");
    setSpecialRequests("");
  };

  return (
    <>
      <Navbar showBackButton={true} backLink="/customer-hub" />
      <div className="page-wrapper">
        <div className="restaurant-booking-container">
          {/* Step 1: Airbnb-style Full Page Layout */}
          {bookingStep === 1 && (
            <div className="airbnb-booking-view">
              {/* 1. Page Header */}
              <header className="listing-header">
                <h1>Premium Dining Experience</h1>
              </header>

              {/* 2. 360° Momento Viewer from Admin */}
              {(() => {
                const activeTable =
                  selectedTable && selectedTable.imageUrl
                    ? selectedTable
                    : tables.find((t) => t.imageUrl);
                const viewUrl = activeTable?.imageUrl || null;
                return viewUrl ? (
                  <div
                    className="listing-gallery"
                    style={{
                      display: "block",
                      height: "420px",
                      borderRadius: "12px",
                      overflow: "hidden",
                      marginBottom: "32px",
                    }}
                  >
                    {viewUrl.includes("momento360") ? (
                      <iframe
                        src={viewUrl}
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                        }}
                        title="360° Virtual Dining Tour"
                        allowFullScreen
                      />
                    ) : (
                      <img
                        src={viewUrl}
                        alt="Dining Area"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          borderRadius: "12px",
                        }}
                      />
                    )}
                  </div>
                ) : null;
              })()}

              {/* 3. Main Content Columns */}
              <div className="listing-body">
                <div className="listing-content">
                  <div className="host-info">
                    <div>
                      <h2>Dining Area</h2>
                      <p>15 tables • Premium Seating • Interactive booking</p>
                    </div>
                    <div className="host-avatar">A</div>
                  </div>

                  <hr className="divider" />
                  <div className="highlights">
                    <div className="highlight-item">
                      <span className="hl-icon">📍</span>
                      <div>
                        <h4>Great Location</h4>
                        <p>
                          Recent guests loved the smooth start to this dining
                          area.
                        </p>
                      </div>
                    </div>
                  </div>
                  <hr className="divider" />

                  <p className="listing-description">
                    Welcome to our premium dining space. We offer a curated
                    atmosphere perfect for families, business travelers, or
                    friends exploring.
                  </p>
                  <hr className="divider" />

                  <div className="amenities-section">
                    <h3>What this place offers</h3>
                    <div className="amenities-grid">
                      <div>📶 High Speed Wifi</div>
                      <div>🚗 Free parking on premises</div>
                      <div>❄️ Air conditioning</div>
                      <div>🎵 Live Music/Ambience</div>
                    </div>
                  </div>
                  <hr className="divider" />

                  {/* TABLES CARD LIST */}
                  <div className="table-cards-section">
                    <h3 style={{ marginBottom: "20px" }}>Select Your Table</h3>
                    {tables.length === 0 ? (
                      <p style={{ color: "#999", fontStyle: "italic" }}>
                        No tables configured yet. Please ask Admin to add
                        tables.
                      </p>
                    ) : (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fill, minmax(270px, 1fr))",
                          gap: "20px",
                        }}
                      >
                        {tables.map((table) => (
                          <div
                            key={table._id}
                            onClick={() =>
                              !table.isBooked && handleTableClick(table)
                            }
                            style={{
                              border:
                                selectedTable?._id === table._id
                                  ? "2px solid #C5A059"
                                  : "1px solid #e0e0e0",
                              borderRadius: "12px",
                              overflow: "hidden",
                              background: "white",
                              cursor: table.isBooked
                                ? "not-allowed"
                                : "pointer",
                              opacity: table.isBooked ? 0.6 : 1,
                              boxShadow:
                                selectedTable?._id === table._id
                                  ? "0 4px 15px rgba(197,160,89,0.25)"
                                  : "0 2px 8px rgba(0,0,0,0.05)",
                              transition: "all 0.2s ease",
                            }}
                          >
                            {table.imageUrl && (
                              <div
                                style={{ height: "150px", overflow: "hidden" }}
                              >
                                {table.imageUrl.includes("momento360") ? (
                                  <iframe
                                    src={table.imageUrl}
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      border: "none",
                                      pointerEvents: "none",
                                    }}
                                    title={table.title}
                                  />
                                ) : (
                                  <img
                                    src={table.imageUrl}
                                    alt={table.title}
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "cover",
                                    }}
                                  />
                                )}
                              </div>
                            )}
                            <div style={{ padding: "14px" }}>
                              <span
                                style={{
                                  fontSize: "0.75rem",
                                  background: "#f5f5f5",
                                  padding: "3px 8px",
                                  borderRadius: "4px",
                                  color: "#666",
                                  fontWeight: "600",
                                }}
                              >
                                {table.category === "large"
                                  ? "Large"
                                  : "Single"}{" "}
                                • #{table.tableNumber}
                              </span>
                              <h4
                                style={{
                                  margin: "8px 0 4px",
                                  fontSize: "1rem",
                                }}
                              >
                                {table.title}
                              </h4>
                              <p
                                style={{
                                  fontSize: "0.85rem",
                                  color: "#555",
                                  margin: "0 0 4px",
                                }}
                              >
                                Fits {table.capacity} people
                              </p>
                              <p
                                style={{
                                  fontSize: "0.82rem",
                                  color: "#888",
                                  margin: 0,
                                }}
                              >
                                {table.description}
                              </p>
                              <p
                                style={{
                                  marginTop: "10px",
                                  fontWeight: "600",
                                  fontSize: "0.85rem",
                                  color: table.isBooked ? "#e74c3c" : "#27ae60",
                                }}
                              >
                                {table.isBooked ? "🔴 Booked" : "🟢 Available"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Sticky Sidebar (Booking Widget) */}
                <div className="listing-sidebar">
                  <div className="booking-widget">
                    <div className="widget-header">
                      <span className="price">
                        ₹
                        {(selectedTable?.price || 500) *
                          (parseInt(persons) || 1)}
                      </span>{" "}
                      <span className="price-label">booking fee</span>
                    </div>

                    <div className="widget-form">
                      <div className="input-row">
                        <div className="input-block">
                          <label>DATE</label>
                          <input
                            type="date"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            min={new Date().toISOString().split("T")[0]}
                          />
                        </div>
                        <div className="input-block">
                          <label>TIME</label>
                          <input
                            type="time"
                            value={bookingTime}
                            onChange={(e) => setBookingTime(e.target.value)}
                          />
                        </div>
                      </div>

                      <div
                        className="input-block"
                        style={{ marginTop: "10px" }}
                      >
                        <label>SELECT TABLE</label>
                        <select
                          value={selectedTable?._id || ""}
                          onChange={(e) => {
                            const table = tables.find(
                              (t) => t._id === e.target.value,
                            );
                            setSelectedTable(table);
                            if (table) setPersons(table.capacity.toString());
                          }}
                          style={{
                            padding: "8px",
                            width: "100%",
                            borderRadius: "5px",
                            border: "1px solid #ddd",
                          }}
                        >
                          <option value="">-- Pick a Table --</option>
                          {tables.map((t) => (
                            <option
                              key={t._id}
                              value={t._id}
                              disabled={t.isBooked}
                            >
                              Table #{t.tableNumber} ({t.category}) Fits{" "}
                              {t.capacity} {t.isBooked ? " - Booked" : ""}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div
                        className="input-block"
                        style={{ marginTop: "10px", marginRight: "15px" }}
                      >
                        <label>NUMBER OF PERSONS</label>
                        <input
                          type="number"
                          value={persons}
                          onChange={(e) => setPersons(e.target.value)}
                          min="1"
                          max={selectedTable?.capacity || 10}
                          style={{
                            padding: "8px",
                            width: "100%",
                            borderRadius: "5px",
                            border: "1px solid #ddd",
                          }}
                          placeholder="Guests count"
                        />
                      </div>

                      {selectedTable ? (
                        <div
                          className="selected-summary"
                          style={{
                            background: "#fcf8f2",
                            padding: "15px",
                            borderRadius: "10px",
                            border: "1px solid #f3e6d3",
                          }}
                        >
                          <div
                            className="sum-header"
                            style={{
                              fontWeight: "bold",
                              color: "#B08D57",
                              marginBottom: "8px",
                            }}
                          >
                            ✓ Table Selected Details
                          </div>
                          <p style={{ margin: "4px 0", fontSize: "0.9rem" }}>
                            <strong>Table Number:</strong> #
                            {selectedTable.tableNumber}
                          </p>
                          <p style={{ margin: "4px 0", fontSize: "0.9rem" }}>
                            <strong>Title:</strong> {selectedTable.title}
                          </p>
                          <p style={{ margin: "4px 0", fontSize: "0.9rem" }}>
                            <strong>Size:</strong>{" "}
                            {selectedTable.category === "large"
                              ? "Large"
                              : "Single"}
                          </p>
                          <p style={{ margin: "4px 0", fontSize: "0.9rem" }}>
                            <strong>Capacity:</strong> Fits up to{" "}
                            {selectedTable.capacity} people
                          </p>
                          <p
                            style={{
                              margin: "4px 0",
                              fontSize: "0.9rem",
                              fontWeight: "bold",
                            }}
                          >
                            <strong>Price:</strong> ₹
                            {selectedTable.price || 500} / person
                          </p>
                        </div>
                      ) : (
                        <div className="warning-summary">
                          📌 Select a table from the left listings
                        </div>
                      )}

                      <div
                        style={{ display: "flex", justifyContent: "center" }}
                      >
                        <button
                          className={`btn-primary btn-reserve ${!selectedTable ? "disabled" : ""}`}
                          onClick={handleProceedToMenu}
                          disabled={!selectedTable}
                          style={{
                            marginLeft: "5px",
                            marginRight: "5px",
                            width: "auto",
                            marginBottom: "5px",
                          }}
                        >
                          Reserve Table
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Confirm Booking */}
          {bookingStep === 2 && (
            <div className="confirmation-card">
              <h2>Confirm Your Reservation</h2>
              <div className="details-section">
                <div className="detail-row">
                  <span className="label">Date:</span>
                  <span className="value">{bookingDate}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Time:</span>
                  <span className="value">{bookingTime}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Guests:</span>
                  <span className="value">{persons}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Table:</span>
                  <span className="value">#{selectedTable?.tableNumber}</span>
                </div>
              </div>
              <div className="total-section">
                <p className="info-text">
                  A confirmation email will be sent upon proceeding with
                  payment.
                </p>
              </div>
              <div className="button-group">
                <button
                  className="btn-secondary"
                  onClick={() => setBookingStep(1)}
                >
                  Back
                </button>
                <button
                  className="btn-primary"
                  onClick={handleConfirmBooking}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Confirming..." : "Proceed to Payment"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {bookingStep === 3 && (
            <div className="payment-card">
              <h2>💳 Secure Payment</h2>
              <div className="booking-summary">
                <div className="summary-item">
                  <span>Reservation Fee</span>
                  <span>₹500</span>
                </div>
                <div className="summary-item">
                  <span>Tax (18%)</span>
                  <span>₹90</span>
                </div>
                <hr />
                <div className="summary-total">
                  <span>Total Amount</span>
                  <span>₹590</span>
                </div>
              </div>

              <div className="payment-options">
                <label className="pay-option">
                  <input
                    type="radio"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Card Payment</span>
                </label>
                <label className="pay-option">
                  <input
                    type="radio"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>UPI / GPay</span>
                </label>
              </div>

              <button
                className="btn-primary btn-full"
                onClick={handlePayment}
                disabled={isProcessing}
              >
                {isProcessing ? "Processing..." : "Pay ₹590"}
              </button>
            </div>
          )}

          {/* Step 4: Success */}
          {bookingStep === 4 && (
            <div className="success-card">
              <div className="success-icon">✅</div>
              <h2>Reservation Confirmed!</h2>
              <p className="success-msg">
                Your table sets successfully coordinate. ID: {bookingId}
              </p>
              <div className="confirmation-summary">
                <div>
                  📌 Table #{selectedTable?.tableNumber} • Date: {bookingDate}
                </div>
                <div>Guests: {persons}</div>
              </div>
              <div className="button-group">
                <button
                  className="btn-secondary"
                  onClick={handleBookAnotherTable}
                >
                  Book Another
                </button>
                <button className="btn-primary" onClick={handleProceedToMenu}>
                  Order Food Now →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap');

        .page-wrapper {
          padding-top: 20px;
        }

        .listing-sidebar {
          position: sticky;
          top: 30px;
          height: fit-content;
        }

        .booking-widget {
          background: white;
          border: 1px solid #e8e8e8;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .widget-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 28px;
          padding-bottom: 20px;
          border-bottom: 1px solid #f0f0f0;
        }

        .price {
          font-size: 24px;
          font-weight: 700;
          color: #1a2e44;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .price-label {
          font-size: 13px;
          font-weight: 400;
          color: #8a8a8a;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .widget-form {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .input-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 20px;
        }

        .input-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 0;
        }

        .input-block label {
          font-size: 11px;
          font-weight: 600;
          color: #5a5a5a;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .input-block input,
        .input-block select {
          padding: 12px 14px;
          border: 1.5px solid #e0e0e0;
          border-radius: 8px;
          font-size: 14px;
          background: #fafafa;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
          transition: all 0.2s;
          color: #1a2e44;
        }

        .input-block input:focus,
        .input-block select:focus {
          outline: none;
          border-color: #1a2e44;
          background: white;
        }

        .selected-summary {
          background: #fcf8f2;
          padding: 16px;
          border-radius: 10px;
          border: 1px solid #f3e6d3;
          margin: 20px 0;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .sum-header {
          font-weight: 700;
          color: #1a2e44;
          margin-bottom: 12px;
          font-size: 13px;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .selected-summary p {
          margin: 6px 0;
          font-size: 13px;
          color: #5a5a5a;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        .warning-summary {
          padding: 16px 20px;
          background: #fff9f0;
          border-radius: 10px;
          text-align: center;
          color: #b08d57;
          margin: 24px 12px;
          font-size: 13px;
          font-weight: 500;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 50px;
          border: 1.5px solid #f3d4b1;
          box-sizing: border-box;
          box-shadow: 0 2px 8px rgba(240, 180, 120, 0.1);
          letter-spacing: 0.3px;
        }

        .btn-reserve {
          width: 100%;
          background: linear-gradient(135deg, #e61e4d 0%, #d70466 100%);
          color: white;
          border: none;
          padding: 16px 18px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
          margin-top: 16px;
        }

        .btn-reserve:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(230, 30, 77, 0.3);
        }

        .btn-reserve:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-reserve:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .note-text {
          text-align: center;
          font-size: 12px;
          color: #8a8a8a;
          margin-top: 12px;
          font-family: 'Google Sans', 'Helvetica Neue', sans-serif;
        }

        @media (max-width: 900px) {
          .listing-sidebar {
            position: relative;
            top: 0;
          }

          .booking-widget {
            padding: 24px;
          }

          .input-row {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .input-block {
            margin-bottom: 16px;
          }
        }
      `}</style>
    </>
  );
}

export default Tables;
