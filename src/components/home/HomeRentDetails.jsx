import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiMapPin,
  FiHome,
  FiPhone,
  FiMessageCircle,
  FiImage,
} from "react-icons/fi";

const HomeRentDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { item } = location.state || {};

  const [activeIndex, setActiveIndex] = useState(0);

  // If user directly opens the URL without property state
  if (!item) {
    return (
      <div style={styles.errorContainer}>
        <FiHome size={50} color="#CBD5E1" />

        <h2 style={styles.errorTitle}>
          Property not found
        </h2>

        <p style={styles.errorText}>
          The property details are not available.
        </p>

        <button
          type="button"
          style={styles.backButton}
          onClick={() => navigate("/HomeRent")}
        >
          <FiArrowLeft size={18} />
          Back to Properties
        </button>
      </div>
    );
  }

  /* ==========================================
     IMAGES
  ========================================== */

  const images =
    item.imageUrls?.length > 0
      ? item.imageUrls
      : item.imageUrl
      ? [item.imageUrl]
      : [];

  /* ==========================================
     WHATSAPP
  ========================================== */

  const sendWhatsApp = () => {
    const message = `
🏠 *Property Enquiry*

*Property Name:* ${item.name}

*Rent:* ₹ ${item.rent} / month

*Location:* ${item.location}

*BHK:* ${item.bhk}

*Phone:* ${item.phone}

*Description:*
${item.description}
`;

    const phoneNumber = "916362775151";

    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, "_blank");
  };

  /* ==========================================
     PREVIOUS IMAGE
  ========================================== */

  const previousImage = () => {
    if (images.length <= 1) return;

    setActiveIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  /* ==========================================
     NEXT IMAGE
  ========================================== */

  const nextImage = () => {
    if (images.length <= 1) return;

    setActiveIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div style={styles.container}>

      {/* =====================================
          HEADER
      ===================================== */}

      <div style={styles.header}>
        <button
          type="button"
          style={styles.headerBackButton}
          onClick={() => navigate("/HomeRent")}
        >
          <FiArrowLeft size={21} />
        </button>

        <div>
          <h1 style={styles.headerTitle}>
            Property Details
          </h1>

          <p style={styles.headerSubtitle}>
            View property information
          </p>
        </div>
      </div>

      {/* =====================================
          MAIN
      ===================================== */}

      <div style={styles.mainContent}>

        {/* =====================================
            IMAGE SECTION
        ===================================== */}

        <div style={styles.imageSection}>

          {images.length > 0 ? (
            <div style={styles.imageContainer}>

              <img
                src={images[activeIndex]}
                alt={item.name || "Property"}
                style={styles.image}
              />

              {/* Previous */}

              {images.length > 1 && (
                <button
                  type="button"
                  style={{
                    ...styles.sliderButton,
                    left: 15,
                  }}
                  onClick={previousImage}
                >
                  <FiChevronLeft size={25} />
                </button>
              )}

              {/* Next */}

              {images.length > 1 && (
                <button
                  type="button"
                  style={{
                    ...styles.sliderButton,
                    right: 15,
                  }}
                  onClick={nextImage}
                >
                  <FiChevronRight size={25} />
                </button>
              )}

              {/* Image Count */}

              {images.length > 1 && (
                <div style={styles.imageCount}>
                  {activeIndex + 1} / {images.length}
                </div>
              )}

            </div>
          ) : (
            <div style={styles.noImage}>
              <FiImage
                size={60}
                color="#CBD5E1"
              />

              <p>No Images Available</p>
            </div>
          )}

          {/* DOTS */}

          {images.length > 1 && (
            <div style={styles.dotContainer}>
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  style={{
                    ...styles.dot,
                    ...(activeIndex === index
                      ? styles.activeDot
                      : {}),
                  }}
                />
              ))}
            </div>
          )}

        </div>

        {/* =====================================
            PROPERTY DETAILS
        ===================================== */}

        <div style={styles.detailsContainer}>

          {/* Property Name */}

          <h2 style={styles.name}>
            {item.name || "Property"}
          </h2>

          {/* Rent */}

          <div style={styles.priceContainer}>
            <span style={styles.price}>
              ₹ {item.rent}
            </span>

            <span style={styles.perMonth}>
              / month
            </span>
          </div>

          {/* =================================
              INFORMATION GRID
          ================================= */}

          <div style={styles.infoGrid}>

            {/* Location */}

            <div style={styles.infoBox}>
              <div style={styles.infoIcon}>
                <FiMapPin size={21} />
              </div>

              <div>
                <p style={styles.label}>
                  Location
                </p>

                <p style={styles.value}>
                  {item.location ||
                    "Not available"}
                </p>
              </div>
            </div>

            {/* BHK */}

            <div style={styles.infoBox}>
              <div style={styles.infoIcon}>
                <FiHome size={21} />
              </div>

              <div>
                <p style={styles.label}>
                  Property Type
                </p>

                <p style={styles.value}>
                  {item.bhk} BHK
                </p>
              </div>
            </div>

            {/* Phone */}

            <div style={styles.infoBox}>
              <div style={styles.infoIcon}>
                <FiPhone size={21} />
              </div>

              <div>
                <p style={styles.label}>
                  Contact
                </p>

                <p style={styles.value}>
                  {item.phone ||
                    "Not available"}
                </p>
              </div>
            </div>

          </div>

          {/* =================================
              DESCRIPTION
          ================================= */}

          <div style={styles.descriptionBox}>

            <h3 style={styles.descriptionTitle}>
              About this Property
            </h3>

            <p style={styles.description}>
              {item.description ||
                "No description available for this property."}
            </p>

          </div>

          {/* =================================
              WHATSAPP
          ================================= */}

          <button
            type="button"
            style={styles.whatsappButton}
            onClick={sendWhatsApp}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform =
                "translateY(-2px)";

              e.currentTarget.style.boxShadow =
                "0 8px 20px rgba(37,211,102,0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform =
                "translateY(0)";

              e.currentTarget.style.boxShadow =
                "none";
            }}
          >
            <FiMessageCircle size={22} />

            <span>
              Book Enquiry
            </span>
          </button>

        </div>
      </div>
    </div>
  );
};

export default HomeRentDetails;

/* =====================================================
   STYLES
===================================================== */

const styles = {
  container: {
    minHeight: "100vh",
    background: "#F5F7FB",
  },

  /* HEADER */

  header: {
    height: 76,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "0 25px",
    borderBottom: "1px solid #E5E7EB",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  },

  headerBackButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    border: "none",
    background: "#F1F5F9",
    color: "#334155",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  headerTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
    color: "#111827",
  },

  headerSubtitle: {
    margin: "3px 0 0",
    fontSize: 13,
    color: "#64748B",
  },

  /* MAIN */

  mainContent: {
    width: "100%",
    maxWidth: 1000,
    margin: "0 auto",
    padding: "25px 20px 70px",
    boxSizing: "border-box",
  },

  /* IMAGE */

  imageSection: {
    width: "100%",
  },

  imageContainer: {
    width: "100%",
    height: 450,
    position: "relative",
    overflow: "hidden",
    borderRadius: 22,
    background: "#E2E8F0",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.10)",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  /* SLIDER BUTTON */

  sliderButton: {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    width: 45,
    height: 45,
    borderRadius: "50%",
    border: "none",
    background: "rgba(0,0,0,0.45)",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    backdropFilter: "blur(5px)",
  },

  /* IMAGE COUNT */

  imageCount: {
    position: "absolute",
    top: 15,
    right: 15,
    background: "rgba(0,0,0,0.55)",
    color: "#FFFFFF",
    padding: "7px 12px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 700,
  },

  /* DOTS */

  dotContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 13,
  },

  dot: {
    width: 7,
    height: 7,
    border: "none",
    padding: 0,
    borderRadius: 10,
    background: "#CBD5E1",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },

  activeDot: {
    width: 22,
    background: "#FF7E5F",
  },

  /* NO IMAGE */

  noImage: {
    width: "100%",
    height: 450,
    borderRadius: 22,
    background: "#E2E8F0",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#94A3B8",
    fontSize: 15,
  },

  /* DETAILS */

  detailsContainer: {
    marginTop: 25,
    background: "#FFFFFF",
    borderRadius: 22,
    padding: 25,
    boxSizing: "border-box",
    boxShadow:
      "0 6px 20px rgba(0,0,0,0.06)",
    border: "1px solid #E5E7EB",
  },

  name: {
    margin: 0,
    fontSize: 30,
    fontWeight: 800,
    color: "#111827",
  },

  priceContainer: {
    display: "flex",
    alignItems: "baseline",
    marginTop: 8,
  },

  price: {
    fontSize: 25,
    fontWeight: 800,
    color: "#FF7E5F",
  },

  perMonth: {
    marginLeft: 5,
    fontSize: 14,
    color: "#64748B",
  },

  /* INFO GRID */

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, 1fr)",
    gap: 15,
    marginTop: 25,
  },

  infoBox: {
    background: "#F8FAFC",
    border: "1px solid #E2E8F0",
    borderRadius: 15,
    padding: 16,
    display: "flex",
    alignItems: "center",
    gap: 12,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: "#FFF1ED",
    color: "#FF7E5F",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  label: {
    margin: 0,
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: 600,
  },

  value: {
    margin: "4px 0 0",
    fontSize: 14,
    color: "#334155",
    fontWeight: 700,
  },

  /* DESCRIPTION */

  descriptionBox: {
    marginTop: 20,
    background: "#F8FAFC",
    borderRadius: 15,
    padding: 20,
    border: "1px solid #E2E8F0",
  },

  descriptionTitle: {
    margin: "0 0 10px",
    fontSize: 18,
    fontWeight: 800,
    color: "#111827",
  },

  description: {
    margin: 0,
    fontSize: 15,
    lineHeight: 1.7,
    color: "#64748B",
  },

  /* WHATSAPP */

  whatsappButton: {
    width: "100%",
    height: 55,
    border: "none",
    borderRadius: 13,
    background: "#25D366",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 25,
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer",
    transition:
      "transform 0.2s ease, box-shadow 0.2s ease",
  },

  /* ERROR */

  errorContainer: {
    minHeight: "100vh",
    background: "#F5F7FB",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: 20,
  },

  errorTitle: {
    margin: "15px 0 5px",
    fontSize: 22,
    color: "#334155",
  },

  errorText: {
    margin: "0 0 20px",
    color: "#94A3B8",
  },

  backButton: {
    border: "none",
    background: "#007AFF",
    color: "#FFFFFF",
    padding: "12px 18px",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700,
  },
};