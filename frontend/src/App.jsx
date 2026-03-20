import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./styles/navbar.css";
import UserLogin from "./pages/UserLogin";
import KitchenLogin from "./pages/KitchenLogin";
import AdminLogin from "./pages/AdminLogin";
import CustomerHub from "./pages/CustomerHub";
import CustomerProfile from "./pages/CustomerProfile";
import BookingStatus from "./pages/BookingStatus";
import Rooms from "./pages/Rooms";
import Tables from "./pages/Tables";
import Menu from "./pages/Menu";
import Kitchen from "./pages/Kitchen";
import Admin from "./pages/Admin";
import AdminRestaurant from "./pages/AdminRestaurant";
import RestaurantMenu from "./pages/RestaurantMenu";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: "15px",
            padding: "12px 20px",
            borderRadius: "10px",
          },
        }}
      />
      <Routes>
        <Route path="/user" element={<UserLogin />} />
        <Route path="/kitchen-login" element={<KitchenLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/customer-hub" element={<CustomerHub />} />
        <Route path="/customer-profile" element={<CustomerProfile />} />
        <Route path="/booking-status" element={<BookingStatus />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/tables" element={<Tables />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/kitchen" element={<Kitchen />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/restaurant" element={<AdminRestaurant />} />
        <Route path="/restaurant-menu" element={<RestaurantMenu />} />
        <Route path="*" element={<Navigate to="/user" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
