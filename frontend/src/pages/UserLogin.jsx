import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

function UserLogin() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [signupPage, setSignupPage] = useState(1); // 1 for page 1, 2 for page 2
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [idCardImage, setIdCardImage] = useState(null);
  const [idCardPreview, setIdCardPreview] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/css/style.css";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIdCardImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setIdCardPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isRegistering) {
      // Page 1: Validate and move to page 2
      if (signupPage === 1) {
        if (!firstName || !lastName || !email) {
          toast.error("Please fill all fields on this page");
          return;
        }
        setSignupPage(2);
        return;
      }

      // Page 2: Submit registration
      if (signupPage === 2) {
        if (!phone || !address || !password) {
          toast.error("Please fill all fields on this page");
          return;
        }

        if (!idCardImage) {
          toast.error("Please upload an ID card image");
          return;
        }

        // Create FormData for file upload
        const formData = new FormData();
        formData.append("role", "customer");
        formData.append("identifier", email);
        formData.append("password", password);
        formData.append("firstName", firstName);
        formData.append("lastName", lastName);
        formData.append("phone", phone);
        formData.append("email", email);
        formData.append("address", address);
        formData.append("idCardImage", idCardImage);

        try {
          const response = await fetch("/api/register", {
            method: "POST",
            body: formData,
          });
          const data = await response.json();

          if (data.success) {
            toast.success("Registration Successful! You can now log in.");
            setIsRegistering(false);
            resetForm();
            setSignupPage(1);
          } else {
            toast.error(data.message || "Registration failed.");
          }
        } catch (err) {
          console.error(err);
          toast.error("Error connecting to server.");
        }
      }
    } else {
      // Login
      try {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: "customer", identifier, password }),
        });
        const data = await response.json();

        if (data.success) {
          toast.success("Logged in successfully!");
          localStorage.setItem("userRole", data.user?.role || "customer");
          localStorage.setItem("userToken", data.token);
          localStorage.setItem("userId", data.user?._id || "");
          localStorage.setItem("userEmail", identifier);
          navigate("/customer-hub");
        } else {
          toast.error(data.message || "Login failed.");
        }
      } catch (err) {
        console.error(err);
        toast.error("Error connecting to server.");
      }
    }
  };

  const handleNextPage = () => {
    if (!firstName || !lastName || !email) {
      toast.error("Please fill all fields on this page");
      return;
    }
    setSignupPage(2);
  };

  const handlePreviousPage = () => {
    setSignupPage(1);
  };

  const resetForm = () => {
    setIdentifier("");
    setPassword("");
    setFirstName("");
    setLastName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setIdCardImage(null);
    setIdCardPreview(null);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="logo-area">
          <img
            src="/image/logooo.png"
            alt="Nisri Suites Logo"
            className="main-logo"
          />
        </div>

        <p className="subtitle">
          {isRegistering ? "Create a Customer Account" : "Customer Sign In"}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegistering ? (
            <>
              {signupPage === 1 ? (
                <>
                  <div
                    style={{
                      marginBottom: "20px",
                      color: "#1A2E44",
                      fontSize: "0.85rem",
                      fontWeight: "600",
                    }}
                  >
                    Step 1 of 2: Basic Information
                  </div>

                  <div className="form-row">
                    <div className="input-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter your first name"
                        required
                      />
                    </div>
                    <div className="input-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleNextPage}
                    className="login-btn"
                  >
                    Next →
                  </button>
                </>
              ) : (
                <>
                  <div
                    style={{
                      marginBottom: "20px",
                      color: "#1A2E44",
                      fontSize: "0.85rem",
                      fontWeight: "600",
                    }}
                  >
                    Step 2 of 2: Additional Information
                  </div>

                  <div className="input-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>Address</label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter your full address"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>ID Card / Passport Image</label>
                    {idCardPreview && (
                      <div
                        style={{ marginBottom: "10px", textAlign: "center" }}
                      >
                        <img
                          src={idCardPreview}
                          alt="ID Card Preview"
                          style={{
                            maxWidth: "100%",
                            maxHeight: "200px",
                            borderRadius: "5px",
                          }}
                        />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      placeholder="Upload your ID card image"
                      required
                    />
                    {idCardImage && (
                      <p style={{ fontSize: "0.85rem", color: "#666" }}>
                        ✓ {idCardImage.name}
                      </p>
                    )}
                  </div>

                  <div className="input-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={handlePreviousPage}
                      className="login-btn"
                      style={{ flex: 1, background: "#6c757d" }}
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="login-btn"
                      style={{ flex: 1 }}
                    >
                      Sign Up
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button type="submit" className="login-btn">
                Sign In
              </button>
            </>
          )}
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "15px",
            cursor: "pointer",
            color: "#1A2E44",
            textDecoration: "underline",
          }}
          onClick={() => {
            setIsRegistering(!isRegistering);
            resetForm();
            setSignupPage(1);
          }}
        >
          {isRegistering
            ? "Already have an account? Sign In"
            : "Need an account? Sign Up"}
        </p>

        <p
          style={{ textAlign: "center", marginTop: "20px", fontSize: "0.8rem" }}
        >
          Staff?{" "}
          <span
            style={{
              cursor: "pointer",
              color: "#1A2E44",
              textDecoration: "underline",
            }}
            onClick={() => navigate("/kitchen-login")}
          >
            Kitchen Login
          </span>{" "}
          |{" "}
          <span
            style={{
              cursor: "pointer",
              color: "#1A2E44",
              textDecoration: "underline",
            }}
            onClick={() => navigate("/admin-login")}
          >
            Admin Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default UserLogin;
