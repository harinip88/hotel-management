import React from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "../styles/navbar.css";

const Navbar = ({ showBackButton = true, backLink = "/customer-hub" }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    toast.success("Logged out successfully");
    navigate("/user");
  };

  return (
    <nav className="navbar-container">
      <div className="navbar-left">
       
        <img
          src="/image/logooo.png"
          alt="Nisri Suites"
          className="navbar-logo"
          onClick={() => navigate("/customer-hub")}
        />
      </div>

      <div className="navbar-right">
        <button
          className="nav-btn profile-btn"
          onClick={() => navigate("/customer-profile")}
          title="My Profile"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </button>
        <button
          className="nav-btn booking-btn"
          onClick={() => navigate("/booking-status")}
          title="Booking Status"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"></path>
            <line x1="16" y1="1" x2="16" y2="5"></line>
            <line x1="8" y1="1" x2="8" y2="5"></line>
            <line x1="3" y1="9" x2="21" y2="9"></line>
          </svg>
        </button>
        <button
          className="nav-btn logout-btn"
          onClick={handleLogout}
          title="Logout"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
