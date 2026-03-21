import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";

const BookingStatus = () => {
  const [loading, setLoading] = useState(true);
  const [bookedRooms, setBookedRooms] = useState([]);
  const [foodOrders, setFoodOrders] = useState([]);
  const [tableBookings, setTableBookings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStatusData();
  }, []);

  useEffect(() => {
    // Delivery Time countdown interval ticker setups triggers
    let timer;
    if (foodOrders.length > 0) {
      timer = setInterval(() => {
        setFoodOrders(prevOrders => 
           prevOrders.map(o => ({
              ...o,
              timeLeft: o.timeLeft > 0 ? o.timeLeft - 1 : 0
           }))
        );
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [foodOrders.length]);

  const fetchStatusData = async () => {
    const userId = localStorage.getItem("userId");
    const userEmail = localStorage.getItem("userEmail");

    if (!userId) {
      toast.error("Please log in first");
      navigate("/user");
      return;
    }

    try {
      const profileRes = await fetch(`/api/profile/${userId}`);
      const profileData = await profileRes.json();
      const currentUser = profileData.user;

      if (!currentUser) throw new Error("User profile issue");

      const roomsRes = await fetch(`/api/bookings/${userId}`);
      const roomsData = await roomsRes.json();
      if (roomsData.bookings) {
        setBookedRooms(roomsData.bookings);
      }

      // Fetch table bookings
      const tableRes = await fetch(`/api/restaurant/bookings/${userId}`);
      const tableData = await tableRes.json();
      if (tableData.bookings) {
        setTableBookings(tableData.bookings);
      }

      const ordersRes = await fetch(`/api/restaurant/orders/user/${userId}`);
      const ordersData = await ordersRes.json();
      if (ordersData.orders) {
        // Appends initial simulated time setup remaining
        const activeOrders = ordersData.orders.filter(o => o.status !== "cancelled" && o.status !== "completed");
        const mappedDurationOrders = activeOrders.map(o => ({
            ...o,
            timeLeft: o.timeLeft !== undefined ? o.timeLeft : 720, // 12 mins starting point default
        }));
        setFoodOrders(mappedDurationOrders);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading status data");
    } finally {
      setLoading(false);
    }
  };

  const cancelFoodOrder = async (orderId) => {
    try {
      const res = await fetch("/api/restaurant/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId }),
      });

      const data = await res.json();

      if (data.success) {
        // 🔥 Instant UI update (no reload needed)
        setFoodOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? { ...o, status: "cancelled" } : o
          )
        );

        toast.success("Food order cancelled successfully!");
      } else {
        toast.error(data.message || "Failed to cancel order");
      }
    } catch (err) {
      toast.error("Error cancelling order");
    }
  };

  // Order food handler
  const handleOrderFood = (bookingId) => {
    localStorage.setItem("currentBookingId", bookingId);
    navigate("/restaurant-menu");
  };

  // Cancel booking handler
  const handleCancelBooking = async (bookingId, diffMin) => {
    if (diffMin <= 10) {
      toast.error("Cannot cancel within 10 minutes of booking time.");
      return;
    }
    try {
      const res = await fetch("/api/restaurant/cancel-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const data = await res.json();
      if (data.success) {
        setTableBookings((prev) => prev.map((b) => b._id === bookingId ? { ...b, status: "cancelled" } : b));
        toast.success("Booking cancelled successfully!");
      } else {
        toast.error(data.message || "Failed to cancel booking");
      }
    } catch (err) {
      toast.error("Error cancelling booking");
    }
  };

  if (loading) {
    return <div className="loading-state">Loading booking status statements...</div>;
  }

  return (
    <>
      <Navbar showBackButton={true} backLink="/customer-hub" />
      <div className="page-wrapper">
        <div className="status-page-viewport">
          <div className="status-page-card">
            {/* Header */}
            <div className="status-page-header">
              <h1 className="page-title">Booking & Service Status</h1>
            </div>

        <div className="status-page-content">
          {/* Room Bookings Summary */}
          <div className="summary-block">
            <h2 className="block-title">
              <span className="block-icon">
                {/* SVG for Suite/Hotel */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c5a059" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </span>
              <span>Room Reservations</span>
            </h2>
            {bookedRooms.length > 0 ? (
              <div className="list-cards">
                {bookedRooms.map((room, idx) => (
                  <div className="detail-card room-card" key={room._id || idx}>
                    <div className="detail-header">
                      <h3>Suite Room #{room.roomId}</h3>
                      <span className={`status-flag ${room.status === 'confirmed' ? 'check-active' : room.status === 'pending' ? 'check-prep' : 'check-cancelled'}`}>
                        {room.status || "Confirmed"}
                      </span>
                    </div>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="detail-label">Type</span>
                        <span className="detail-value">{room.type} Suite</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Check-In</span>
                        <span className="detail-value">{room.checkInDate ? new Date(room.checkInDate).toLocaleDateString() : "-"}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Check-Out</span>
                        <span className="detail-value">{room.checkOutDate ? new Date(room.checkOutDate).toLocaleDateString() : "-"}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Guests</span>
                        <span className="detail-value">{room.guests || "-"}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Rate</span>
                        <span className="detail-value">₹{room.price}/night</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">No active room reservations found.</div>
            )}
          </div>

          {/* Table Bookings Summary */}
          <div className="summary-block">
            <h2 className="block-title">
              <span className="block-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c5a059" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="7" width="18" height="10" rx="2" />
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </svg>
              </span>
              <span>Table Bookings</span>
            </h2>
            {tableBookings.length > 0 ? (
              <div className="list-cards">
                {tableBookings.map((booking, idx) => {
                  // Calculate time left for cancellation
                  const bookingDateTime = new Date(`${booking.bookingDate}T${booking.bookingTime}`);
                  const now = new Date();
                  const diffMs = bookingDateTime - now;
                  const diffMin = Math.floor(diffMs / 60000);
                  return (
                    <div className="detail-card table-card" key={booking._id || idx}>
                      <div className="detail-header">
                        <h3>Table #{booking.tableNumber}</h3>
                        <span className={`status-flag ${booking.status === 'confirmed' ? 'check-active' : booking.status === 'pending' ? 'check-prep' : 'check-cancelled'}`}>{booking.status || "Confirmed"}</span>
                      </div>
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span className="detail-label">Date</span>
                          <span className="detail-value">{booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : "-"}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Time</span>
                          <span className="detail-value">{booking.bookingTime}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Guests</span>
                          <span className="detail-value">{booking.persons}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Special Requests</span>
                          <span className="detail-value">{booking.specialRequests || "-"}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Booking ID</span>
                          <span className="detail-value">{booking.bookingId}</span>
                        </div>
                      </div>
                      {/* Order Food Button */}
                      {booking.status === "confirmed" && diffMin > 10 && (
                        <div className="cancel-footer">
                          <button className="cancel-food-btn" onClick={() => handleOrderFood(booking.bookingId)}>
                            Order Food
                          </button>
                          <button className="cancel-food-btn" style={{background:'#d9534f',marginLeft:'10px'}} onClick={() => handleCancelBooking(booking._id, diffMin)}>
                            Cancel Booking
                          </button>
                        </div>
                      )}
                      {booking.status === "confirmed" && diffMin <= 10 && (
                        <div className="cancel-footer">
                          <button className="cancel-food-btn" disabled>
                            Cannot cancel within 10 min
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">No active table bookings found.</div>
            )}
          </div>
          {/* Food Orders Summary */}
          <div className="summary-block">
            <h2 className="block-title">
              <span className="block-icon">
                {/* SVG for Food Order */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c5a059" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
                  <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
                  <line x1="6" y1="1" x2="6" y2="4"></line>
                  <line x1="10" y1="1" x2="10" y2="4"></line>
                  <line x1="14" y1="1" x2="14" y2="4"></line>
                </svg>
              </span>
              <span>Food Orders</span>
            </h2>
            {foodOrders.length > 0 ? (
              <div className="list-cards">
                {foodOrders.map((order, idx) => {
                  const minutes = Math.floor(order.timeLeft / 60);
                  const seconds = order.timeLeft % 60;
                  return (
                    <div className="detail-card food-card" key={order.id || idx}>
                      <div className="detail-header">
                        <h3>Order #{order.id}</h3>
                        <span className="status-flag check-prep">{order.status || "Preparing"}</span>
                      </div>
                      <div className="detail-grid">
                        <div className="detail-item">
                          <span className="detail-label">Destination</span>
                          <span className="detail-value">Table {order.table || "Main"}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Time Remaining</span>
                          <span className="detail-value">{minutes} mins {seconds} secs</span>
                        </div>
                        <div className="detail-item full-width">
                          <span className="detail-label">Items ordered</span>
                          <div className="order-items-strip">
                            {order.items && order.items.map((item, idX) => (
                              <span className="item-token" key={idX}>
                                {item.name || item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      {/* Cancel Option if time > 10 minutes (600 seconds) */}
                      {order.status !== "cancelled" && order.status !== "completed" && order.timeLeft > 120 && (
                        <div className="cancel-footer">
                          <button className="cancel-food-btn" onClick={() => cancelFoodOrder(order._id || order.id)}>
                            Cancel Order
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">No active food updates found.</div>
            )}
            
          </div>
        </div>
      </div>
    </div>

      <style>{`
        .status-page-viewport {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f7fa 0%,100%);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          box-sizing: border-box;
        }

        .status-page-card {
          width: 100%;
          max-width: 900px;
          background-color: white;
          border-radius: 16px;
          box-shadow: 0 10px 40px rgba(26, 46, 68, 0.1);
          overflow: hidden;
        }

        .status-page-header {
          background-color: #1a2e44;
          padding: 35px 40px;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .page-title { font-size: 23px; font-weight: 700; margin: 0; }

        .status-page-content { padding: 40px; display: flex; flex-direction: column; gap: 40px; }

        .block-title {
          font-size: 18px; font-weight: 700; color: #1a2e44; margin: 0 0 20px 0; display: flex; align-items: center; gap: 10px; padding-bottom: 12px; border-bottom: 2px solid #c5a059;
        }

        .list-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 20px; }

        .detail-card {
          background-color: white; border-radius: 12px; border: 1px solid #edf2f7; border-left: 4px solid #c5a059; padding: 20px; display: flex; flex-direction: column; gap: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); position: relative;
        }

        .detail-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 1px solid #f1f3f5; }
        .detail-header h3 { margin: 0; font-size: 15px; color: #1a2e44; font-weight: 800; }

        .status-flag { font-size: 10px; font-weight: 800; padding: 6px 12px; border-radius: 20px; text-transform: uppercase; color: white; }
        .status-flag.check-active { background-color: #28a745; }
        .status-flag.check-cancelled { background-color: #dc3545; }
        .status-flag.check-prep { background-color: #fd7e14; }

        .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .detail-item { display: flex; flex-direction: column; gap: 3px; }
        .detail-item.full-width { grid-column: 1 / span 2; }
        .detail-label { font-size: 10px; font-weight: 700; color: #a0aec0; text-transform: uppercase; }
        .detail-value { font-size: 14px; font-weight: 600; color: #2d3748; }

        .order-items-strip { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 5px; }
        .item-token { font-size: 11px; font-weight: 600; padding: 4px 10px; background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 6px; color: #4a5568; }

        .cancel-footer { margin-top: 10px; border-top: 1px solid #f1f3f5; padding-top: 15px; display: flex; justify-content: flex-end; }
        .cancel-food-btn { background-color: #d9534f; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; transition: background 0.2s; }
        .cancel-food-btn:hover { background-color: #c9302c; }

        .empty-state { padding: 30px; text-align: center; background-color: #fafbfc; border-radius: 12px; font-size: 13px; color: #718096; border: 1px dashed #e2e8f0; font-style: italic; }
        .loading-state { height: 100vh; display: flex; justify-content: center; align-items: center; font-size: 15px; color: #1a2e44; font-weight: 600; }

        @media (max-width: 600px) { .list-cards { grid-template-columns: 1fr; } .status-page-header { flex-direction: column; gap: 15px; text-align: center; } }
      `}</style>
    </div>
    </>
  );
};

export default BookingStatus;
