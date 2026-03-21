import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function CustomerHub() {
  const navigate = useNavigate();

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/css/hub-style.css";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    navigate("/user");
  };

  return (
    <div className="stripe-wrapper">
      <div className="brand-overlay" onClick={() => navigate("/restaurant-menu")}>
        <img src="/image/order.png" alt="Order Food" className="hub-logo" />
      </div>

      <div className="stripe rooms-stripe" onClick={() => navigate("/rooms")}>
        <div className="stripe-content">
          <h2>The Suites</h2>
          <p>Nisri Nights</p>
        </div>
      </div>

      <div className="stripe tables-stripe" onClick={() => navigate("/tables")}>
        <div className="stripe-content">
          <h2>The Restaurant</h2>
          <p>Nisri Bites</p>
        </div>
      </div>

      <button
        onClick={() => navigate("/booking-status")}
        className="btn-booking"
      >
        Booking Status
      </button>
      <button
        onClick={() => navigate("/customer-profile")}
        className="btn-profile"
      >
        My Profile
      </button>
      <button onClick={handleLogout} className="btn-logout">
        Logout
      </button>
    </div>
  );
}

export default CustomerHub;
