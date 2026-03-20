import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";

const CustomerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [newIdCardImage, setNewIdCardImage] = useState(null);
  const [idCardPreview, setIdCardPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("userToken");

    if (!userId || !token) {
      toast.error("Please log in first");
      navigate("/user");
      return;
    }

    try {
      const response = await fetch(`/api/profile/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Unauthorized. Please log in again.");
          localStorage.removeItem("userId");
          localStorage.removeItem("userToken");
          navigate("/user");
          return;
        }
        if (response.status === 404) {
          toast.error("Profile not found. Please log in again.");
          localStorage.removeItem("userId");
          navigate("/user");
          return;
        }
        toast.error(`Error: ${response.status}`);
        setLoading(false);
        return;
      }
      if (contentType && contentType.includes("application/json")) {
        const data = await response.json();
        if (data.success) {
          setProfile(data.user);
          setFormData({
            firstName: data.user.firstName || "",
            lastName: data.user.lastName || "",
            phone: data.user.phone || "",
            email: data.user.email || "",
            address: data.user.address || "",
          });
          if (data.user.idCardImage) {
            setIdCardPreview(data.user.idCardImage);
          }
        } else {
          toast.error(
            data.message || "Profile not found. Please log in again.",
          );
          localStorage.removeItem("userId");
          navigate("/user");
        }
      } else {
        toast.error("Server returned non-JSON response");
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      toast.error(
        "Cannot connect to server. Please ensure backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewIdCardImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setIdCardPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile) return;

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("address", formData.address);

      if (newIdCardImage) {
        formDataToSend.append("idCardImage", newIdCardImage);
      }

      const response = await fetch(`/api/profile/${profile._id}`, {
        method: "PUT",
        body: formDataToSend,
      });

      const data = await response.json();

      if (data.success) {
        setProfile(data.user);
        setIsEditing(false);
        setNewIdCardImage(null);
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.message || "Failed to update profile");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating profile");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("userToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    navigate("/user");
  };

  if (loading) {
    return <div className="status-message">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="status-message">Profile not found</div>;
  }

  return (
    <>
      <Navbar showBackButton={true} backLink="/customer-hub" />
      <div className="page-wrapper">
        <div className="profile-container">
          <div className="profile-wrapper">
            {/* Header */}
            <div className="profile-header-section">
              <div className="header-content">
                <h1 className="profile-title">Guest Profile</h1>
              </div>
              <div className="header-divider"></div>
            </div>

            {/* Main Content */}
            <div className="profile-main">
              {!isEditing ? (
                <div className="profile-view">
                  {/* Personal Information Section - 3 Rows, 2 Columns Grid */}
                  <div className="info-section">
                    <h2 className="section-title">
                      <span className="title-icon">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#c5a059"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                      </span>
                      Personal Information
                    </h2>

                    <div className="info-grid">
                      {/* Row 1 */}
                      <div className="info-item">
                        <span className="info-label">First Name</span>
                        <span className="info-value">{profile.firstName}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Last Name</span>
                        <span className="info-value">{profile.lastName}</span>
                      </div>

                      {/* Row 2 */}
                      <div className="info-item">
                        <span className="info-label">Email Address</span>
                        <span className="info-value">{profile.email}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Phone Number</span>
                        <span className="info-value">{profile.phone}</span>
                      </div>

                      {/* Row 3 - Full Width */}
                      <div className="info-item full-width">
                        <span className="info-label">Address</span>
                        <span className="info-value address-text">
                          {profile.address}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ID Card Section */}
                  {profile.idCardImage && (
                    <div className="info-section id-section">
                      <h2 className="section-title">
                        <span className="title-icon">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#c5a059"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="16"
                              rx="2"
                              ry="2"
                            ></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                        </span>
                        ID Card / Passport
                      </h2>
                      <div className="id-card-container">
                        <img
                          src={profile.idCardImage}
                          alt="ID Card"
                          className="id-card-image"
                        />
                      </div>
                    </div>
                  )}

                  {/* Action Buttons below User Details */}
                  <div className="action-buttons">
                    <button
                      className="btn-primary"
                      onClick={() => setIsEditing(true)}
                    >
                      Edit Profile
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => navigate("/customer-hub")}
                    >
                      Back to Hub
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="profile-form">
                  <h2 className="form-title">Edit Your Profile</h2>

                  <div className="form-row">
                    <div className="input-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="input-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="input-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="input-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows="3"
                      required
                    />
                  </div>

                  <div className="input-group">
                    <label>ID Card / Passport Image</label>
                    {idCardPreview && (
                      <div className="preview-container">
                        <img
                          src={idCardPreview}
                          alt="ID Card Preview"
                          className="preview-image"
                        />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="file-input"
                    />
                    {newIdCardImage && (
                      <p className="file-info">✓ {newIdCardImage.name}</p>
                    )}
                  </div>

                  <div className="form-buttons">
                    <button type="submit" className="btn-primary">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setIsEditing(false);
                        setNewIdCardImage(null);
                        setIdCardPreview(profile.idCardImage);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        <style>{`
        body {
}
          .profile-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #f5f7fa 0%, 100%);
            padding: 20px;
          }
            

          .profile-wrapper {
            max-width: 900px;
            margin: 0 auto;
            background-color: white;
            border-radius: 20px;
            box-shadow: 0 15px 40px rgba(26, 46, 68, 0.15);
            overflow: hidden;
          }

          .status-message {
            text-align: center;
            padding: 100px 40px;
            font-size: 18px;
            color: #1a2e44;
          }

          .profile-header-section {
            background: linear-gradient(135deg, #1a2e44 0%, #122132 100%);
            padding: 45px 40px 35px;
            color: white;
          }

          .header-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
          }

          .profile-title {
            font-size: 32px;
            font-weight: 700;
            margin: 0;
            letter-spacing: 1px;
            color: white;
          }

          .logout-btn-hotel {
            background-color: #c5a059;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 1px;
            transition: all 0.3s ease;
          }

          .logout-btn-hotel:hover {
            background-color: #d4b570;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(197, 160, 89, 0.3);
          }

          .header-divider {
            width: 60px;
            height: 3px;
            background-color: #c5a059;
            border-radius: 2px;
          }

          .profile-main {
            padding: 50px 40px;
          }

          .profile-view {
            display: flex;
            flex-direction: column;
            gap: 40px;
          }

          .section-title {
            font-size: 20px;
            font-weight: 700;
            color: #1a2e44;
            margin: 0 0 30px 0;
            display: flex;
            align-items: center;
            gap: 12px;
            padding-bottom: 12px;
          }

          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            grid-template-rows: auto auto auto;
            gap: 30px;
          }

          .info-item {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .info-item.full-width {
            grid-column: 1 / span 2;
          }

          .info-label {
            font-size: 11px;
            font-weight: 800;
            color: #888;
            text-transform: uppercase;
            letter-spacing: 1.5px;
          }

          .info-value {
            font-size: 16px;
            font-weight: 600;
            color: #1a2e44;
            padding: 14px 18px;
            background-color: #f9fbff;
            border-radius: 10px;
            box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.02);
          }

          .address-text {
            white-space: pre-wrap;
            word-break: break-word;
            line-height: 1.6;
          }

         

          .id-card-image {
            max-width: 100%;
            max-height: 350px;
            border-radius: 12px;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
          }

          .action-buttons {
            display: flex;
            gap: 20px;
            margin-top: 20px;
            justify-content: center;
          }

          .btn-primary,
          .btn-secondary {
            padding: 16px 36px;
            border: none;
            border-radius: 12px;
            cursor: pointer;
            font-weight: 700;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            transition: all 0.3s ease;
            min-width: 180px;
          }

          .btn-primary {
            background: linear-gradient(135deg, #1a2e44 0%, #122132 100%);
            color: white;
          }

          .btn-primary:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 25px rgba(26, 46, 68, 0.3);
          }

          .btn-secondary {
            background-color: #c5a059;
            color: white;
          }

          .btn-secondary:hover {
            background-color: #d4b570;
            transform: translateY(-3px);
            box-shadow: 0 10px 25px rgba(197, 160, 89, 0.3);
          }

          .form-title {
            font-size: 26px;
            font-weight: 700;
            color: #1a2e44;
            margin-bottom: 40px;
            text-align: center;
          }

          .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 25px;
            margin-bottom: 25px;
          }

          .input-group {
            margin-bottom: 25px;
          }

          .input-group label {
            display: block;
            font-weight: 700;
            margin-bottom: 12px;
            color: #1a2e44;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .input-group input,
          .input-group textarea {
            width: 100%;
            padding: 14px 18px;
            border: 2px solid #edf2f7;
            border-radius: 10px;
            font-size: 15px;
            transition: all 0.3s ease;
            box-sizing: border-box;
            background-color: #fcfcfc;
          }

          .input-group input:focus,
          .input-group textarea:focus {
            outline: none;
            border-color: #c5a059;
            background-color: white;
            box-shadow: 0 0 0 4px rgba(197, 160, 89, 0.1);
          }

          .file-input {
            padding: 10px 0 !important;
            border: none !important;
            background: transparent !important;
          }

          .file-info {
            font-size: 13px;
            color: #28a745;
            margin-top: 10px;
            font-weight: 600;
          }

          .preview-container {
            display: flex;
            justify-content: center;
            margin-bottom: 20px;
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 10px;
          }

          .preview-image {
            max-width: 100%;
            max-height: 200px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }

          .form-buttons {
            display: flex;
            gap: 20px;
            margin-top: 40px;
            justify-content: center;
          }

          @media (max-width: 768px) {
            .profile-container {
              padding: 40px 15px;
            }

            .info-grid,
            .form-row {
              grid-template-columns: 1fr;
            }

            .info-item.full-width {
              grid-column: span 1;
            }

            .header-content {
              flex-direction: column;
              text-align: center;
              gap: 20px;
            }

            .action-buttons,
            .form-buttons {
              flex-direction: column;
            }

            .btn-primary,
            .btn-secondary {
              width: 100%;
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default CustomerProfile;
