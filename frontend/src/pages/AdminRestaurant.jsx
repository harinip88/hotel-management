import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import "../styles/admin-restaurant.css";

function AdminRestaurant({ hideNavbar = false }) {
  const [activeTab, setActiveTab] = useState("images");
  const [images, setImages] = useState([]);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [tablePoints, setTablePoints] = useState([]);
  const [showMappingTool, setShowMappingTool] = useState(false);

  // Image upload form states
  const [imageUrl, setImageUrl] = useState("");
  const [imageType, setImageType] = useState("360");
  const [imageTitle, setImageTitle] = useState("");
  const [imageDesc, setImageDesc] = useState("");

  // Table point form states
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("2");
  const [category, setCategory] = useState("2-seater");
  const [lastClickPos, setLastClickPos] = useState(null);
  const [price, setPrice] = useState(""); // Pricing state

  const imageContainerRef = useRef(null);

  // Fetch images on mount
  useEffect(() => {
    fetchImages();
  }, []);

  // Fetch table points when image is selected
  useEffect(() => {
    if (selectedImageId) {
      fetchTablePoints(selectedImageId);
    }
  }, [selectedImageId]);

  const fetchImages = async () => {
    try {
      const response = await fetch("/api/restaurant/images");
      const data = await response.json();
      if (data.success) {
        setImages(data.images);
        if (data.images.length > 0 && !selectedImageId) {
          setSelectedImageId(data.images[0]._id);
          setSelectedImage(data.images[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching images:", err);
      toast.error("Error loading images");
    }
  };

  const fetchTablePoints = async (imageId) => {
    try {
      const response = await fetch(`/api/restaurant/table-points/${imageId}`);
      const data = await response.json();
      if (data.success) {
        setTablePoints(data.tablePoints);
      }
    } catch (err) {
      console.error("Error fetching table points:", err);
    }
  };

  const handleUploadImage = async (e) => {
    e.preventDefault();

    if (!imageUrl) {
      toast.error("Please provide an image URL");
      return;
    }

    const formData = new FormData();
    formData.append("imageUrl", imageUrl);
    formData.append("imageType", imageType);
    formData.append("title", imageTitle);
    formData.append("description", imageDesc);

    try {
      const response = await fetch("/api/admin/restaurant/images", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Image uploaded successfully!");
        setImageUrl("");
        setImageTitle("");
        setImageDesc("");

        fetchImages();
      }
    } catch (err) {
      console.error("Error uploading image:", err);
      toast.error("Error uploading image");
    }
  };

  const handleImageClick = (e) => {
    if (!showMappingTool) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setLastClickPos({ top: y, left: x });
  };

  const handleAddTablePoint = async () => {
    if (!tableNumber || !selectedImageId || !lastClickPos) {
      toast.error("Please fill all fields and click position on image");
      return;
    }

    try {
      const response = await fetch("/api/admin/restaurant/table-points", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: parseInt(tableNumber),
          capacity: parseInt(capacity),
          category,
          position: lastClickPos,
          imageId: selectedImageId,
          price: parseFloat(price) || 0,
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Table point added successfully!");
        setTableNumber("");
        setCapacity("2");
        setCategory("2-seater");
        setLastClickPos(null);
        fetchTablePoints(selectedImageId);
      }
    } catch (err) {
      console.error("Error adding table point:", err);
      toast.error("Error adding table point");
    }
  };

  const handleDeleteTablePoint = async (pointId) => {
    if (window.confirm("Delete this table point?")) {
      try {
        const response = await fetch(
          `/api/admin/restaurant/table-points/${pointId}`,
          {
            method: "DELETE",
          },
        );
        const data = await response.json();
        if (data.success) {
          toast.success("Table point deleted");
          fetchTablePoints(selectedImageId);
        }
      } catch (err) {
        console.error("Error deleting table point:", err);
        toast.error("Error deleting table point");
      }
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (
      window.confirm(
        "⚠️ Delete this image and all its table points? This action cannot be undone!",
      )
    ) {
      try {
        const response = await fetch(
          `/api/admin/restaurant/images/${imageId}`,
          {
            method: "DELETE",
          },
        );
        const data = await response.json();
        if (data.success) {
          toast.success("Image and associated table points deleted!");
          if (selectedImageId === imageId) {
            setSelectedImageId(null);
            setSelectedImage(null);
            setTablePoints([]);
          }
          fetchImages();
        } else {
          toast.error(data.message || "Error deleting image");
        }
      } catch (err) {
        console.error("Error deleting image:", err);
        toast.error("Error deleting image");
      }
    }
  };

  return (
    <>
      {!hideNavbar && <Navbar showBackButton={true} backLink="/admin" />}
      <div
        className="page-wrapper"
        style={{ paddingTop: hideNavbar ? "0px" : "20px" }}
      >
        <div className="admin-restaurant-container">
          <h1>Restaurant Management</h1>

          <div className="admin-tabs">
            <button
              className={`tab-btn ${activeTab === "images" ? "active" : ""}`}
              onClick={() => setActiveTab("images")}
            >
              360° Images
            </button>
            <button
              className={`tab-btn ${activeTab === "tables" ? "active" : ""}`}
              onClick={() => setActiveTab("tables")}
            >
              Table Points
            </button>
          </div>

          {/* Images Tab */}
          {activeTab === "images" && (
            <div className="tab-content">
              <div className="form-section">
                <h2>Upload 360° Image</h2>
                <form onSubmit={handleUploadImage} className="restaurant-form">
                  <div className="form-group">
                    <label>Image URL (Momento360 or direct link)</label>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>

                  <div className="form-group">
                    <label>Image Type</label>
                    <select
                      value={imageType}
                      onChange={(e) => setImageType(e.target.value)}
                    >
                      <option value="360">360° View</option>
                      <option value="normal">Normal Image</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      value={imageTitle}
                      onChange={(e) => setImageTitle(e.target.value)}
                      placeholder="e.g., Main Hall, Private Room"
                    />
                  </div>

                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={imageDesc}
                      onChange={(e) => setImageDesc(e.target.value)}
                      placeholder="Optional description"
                      rows="3"
                    />
                  </div>

                  <button type="submit" className="btn-primary">
                    Upload Image
                  </button>
                </form>
              </div>

              <div className="images-list-section">
                <h2>Existing Images</h2>
                {images.length === 0 ? (
                  <div className="no-images-msg">
                    <p>
                      No images uploaded yet. Upload your first floor plan
                      above!
                    </p>
                  </div>
                ) : (
                  <div className="images-grid">
                    {images.map((img) => (
                      <div
                        key={img._id}
                        className={`image-card ${selectedImageId === img._id ? "selected" : ""}`}
                      >
                        <div
                          className="image-preview"
                          onClick={() => {
                            setSelectedImageId(img._id);
                            setSelectedImage(img);
                          }}
                        >
                          {img.imageUrl.includes("momento360") ? (
                            <div className="momento-preview">
                              <icon>🔄</icon>
                              <p>360° View</p>
                            </div>
                          ) : (
                            <img
                              src={img.imageUrl}
                              alt={img.title}
                              onError={(e) => {
                                e.target.src =
                                  "https://via.placeholder.com/200?text=360+Image";
                              }}
                            />
                          )}
                          <div className="image-overlay">
                            <p className="view-btn">👁️ View with Tables</p>
                          </div>
                        </div>
                        <div className="image-info">
                          <h3>{img.title}</h3>
                          <p className="image-type">
                            {img.imageType === "360"
                              ? "🔄 360° View"
                              : "📷 Normal"}
                          </p>
                        </div>
                        <div className="image-actions">
                          <button
                            className="btn-view"
                            onClick={() => {
                              setSelectedImageId(img._id);
                              setSelectedImage(img);
                              setActiveTab("tables");
                            }}
                            title="View image with table points"
                          >
                            View Tables
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDeleteImage(img._id)}
                            title="Delete this image and all its table points"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tables Tab */}
          {activeTab === "tables" && (
            <div className="tab-content">
              {selectedImage ? (
                <>
                  <div className="mapping-section">
                    <h2>Interactive Table Mapping - {selectedImage.title}</h2>

                    <div className="mapping-container">
                      <div className="image-area">
                        <div
                          ref={imageContainerRef}
                          className={`image-wrapper ${showMappingTool ? "active" : ""}`}
                          onClick={handleImageClick}
                        >
                          {selectedImage.imageUrl.includes("momento360") ? (
                            <div className="iframe-container">
                              <iframe
                                src={selectedImage.imageUrl}
                                className="momento-iframe"
                                title="360° Floor Plan"
                                allowFullScreen
                              />
                              <div className="iframe-notice">
                                <p>
                                  ⚠️ Table mapping is not available for 360°
                                  Momento360 viewers.
                                </p>
                                <p>
                                  Use a regular floor plan image to place table
                                  points.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <>
                              <img
                                src={selectedImage.imageUrl}
                                alt={selectedImage.title}
                              />

                              {/* Render table points */}
                              {tablePoints.map((point) => (
                                <div
                                  key={point._id}
                                  className="table-marker"
                                  style={{
                                    top: `${point.position.top}%`,
                                    left: `${point.position.left}%`,
                                  }}
                                >
                                  <div className="marker-dot">
                                    <span>{point.tableNumber}</span>
                                  </div>
                                </div>
                              ))}

                              {/* Show clicked position */}
                              {lastClickPos && showMappingTool && (
                                <div
                                  className="table-marker selected-pos"
                                  style={{
                                    top: `${lastClickPos.top}%`,
                                    left: `${lastClickPos.left}%`,
                                  }}
                                >
                                  <div className="marker-dot pending">
                                    <span>?</span>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        <button
                          className={`toggle-mapping ${showMappingTool ? "active" : ""}`}
                          onClick={() => setShowMappingTool(!showMappingTool)}
                          disabled={selectedImage.imageUrl.includes(
                            "momento360",
                          )}
                          title={
                            selectedImage.imageUrl.includes("momento360")
                              ? "Table mapping not available for 360° images"
                              : "Click to enable table placement mode"
                          }
                        >
                          {showMappingTool
                            ? "✓ Click Table Position"
                            : "Enable Mapping"}
                        </button>
                      </div>

                      <div className="form-area">
                        <h3>Add Table</h3>
                        {selectedImage.imageUrl.includes("momento360") ? (
                          <div className="info-box warning">
                            <p>🔄 This is a Momento360 360° viewer.</p>
                            <p>
                              Table mapping only works with regular floor plan
                              images.
                            </p>
                            <p>
                              Please upload a standard floor plan image to
                              enable table placement.
                            </p>
                          </div>
                        ) : (
                          <>
                            {lastClickPos && (
                              <p className="coord-info">
                                Position: {lastClickPos.left.toFixed(1)}%,{" "}
                                {lastClickPos.top.toFixed(1)}%
                              </p>
                            )}

                            <div className="form-group">
                              <label>Table Number</label>
                              <input
                                type="number"
                                value={tableNumber}
                                onChange={(e) => setTableNumber(e.target.value)}
                                placeholder="1, 2, 3..."
                              />
                            </div>

                            <div className="form-group">
                              <label>Capacity</label>
                              <select
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                              >
                                <option value="2">2 Seater</option>
                                <option value="4">4 Seater</option>
                                <option value="6">6 Seater</option>
                                <option value="8">8 Seater</option>
                              </select>
                            </div>

                            <div className="form-group">
                              <label>Category</label>
                              <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                              >
                                <option value="2-seater">2-Seater</option>
                                <option value="family">Family (2)</option>
                              </select>
                            </div>

                            <div className="form-group">
                              <label>Price (Booking Fee)</label>
                              <input
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="e.g. 500"
                              />
                            </div>

                            <button
                              className="btn-primary"
                              onClick={handleAddTablePoint}
                            >
                              Add Table Point
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="table-points-list">
                      <h3>Placed Tables ({tablePoints.length})</h3>
                      <div className="points-table">
                        <div className="table-header">
                          <div>Table #</div>
                          <div>Capacity</div>
                          <div>Category</div>
                          <div>Position</div>
                          <div>Action</div>
                        </div>
                        {tablePoints.map((point) => (
                          <div key={point._id} className="table-row">
                            <div>{point.tableNumber}</div>
                            <div>{point.capacity} seater</div>
                            <div>{point.category}</div>
                            <div>
                              {point.position.left.toFixed(1)}%,{" "}
                              {point.position.top.toFixed(1)}%
                            </div>
                            <div>
                              <button
                                className="btn-delete"
                                onClick={() =>
                                  handleDeleteTablePoint(point._id)
                                }
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="no-image-msg">
                  Please select or upload an image first
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .page-wrapper {
          padding-top: 20px;
        }
      `}</style>
    </>
  );
}

export default AdminRestaurant;
