import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiMapPin,
  FiPhone,
  FiMessageCircle,
  FiChevronLeft,
  FiChevronRight,
  FiHome,
} from "react-icons/fi";

import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const NearbyProperties = () => {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  /* ==========================================
     FETCH PROPERTIES
  ========================================== */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "nearbyProperties"),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProperties(data);
        setFilteredData(data);
        setLoading(false);
      },
      (error) => {
        console.error(
          "Properties Firestore Error:",
          error
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  /* ==========================================
     SEARCH
  ========================================== */

  const handleSearch = (text) => {
    setSearch(text);

    if (!text.trim()) {
      setFilteredData(properties);
      return;
    }

    const searchText = text
      .toLowerCase()
      .trim();

    const filtered = properties.filter(
      (item) => {
        const name =
          item.name?.toLowerCase() || "";

        const location =
          item.location?.toLowerCase() || "";

        const price =
          item.price
            ?.toString()
            .toLowerCase() || "";

        const phone =
          item.phone
            ?.toString()
            .toLowerCase() || "";

        const description =
          item.description
            ?.toLowerCase() || "";

        return (
          name.includes(searchText) ||
          location.includes(searchText) ||
          price.includes(searchText) ||
          phone.includes(searchText) ||
          description.includes(searchText)
        );
      }
    );

    setFilteredData(filtered);
  };

  /* ==========================================
     WHATSAPP
  ========================================== */

  const sendWhatsApp = (item) => {
    const message = `
🏠 *Property Enquiry*

Property Name: ${item.name}

Price: ₹ ${item.price}

Location: ${item.location}

Phone: ${item.phone}

Description:
${item.description}
    `;

    const phoneNumber =
      "916362775151";

    const url =
      `https://wa.me/${phoneNumber}` +
      `?text=${encodeURIComponent(message)}`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* ==========================================
     DETAILS
  ========================================== */

  const handleDetails = (item) => {
    navigate("/HomeRentDetails", {
      state: {
        item,
      },
    });
  };

  /* ==========================================
     LOADING
  ========================================== */

  if (loading) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.loader}></div>

        <p style={styles.loadingText}>
          Loading properties...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.container}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>
            NearBy Properties
          </h1>

          <p style={styles.headerSubtitle}>
            Explore properties available near you
          </p>
        </div>

        <div style={styles.headerIcon}>
          <FiHome size={24} />
        </div>
      </div>

      {/* MAIN CONTENT */}

      <div style={styles.content}>

        {/* SEARCH */}

        <div style={styles.searchBox}>
          <FiSearch
            size={21}
            color="#64748B"
          />

          <input
            type="text"
            placeholder="Search by location, price..."
            value={search}
            onChange={(e) =>
              handleSearch(e.target.value)
            }
            style={styles.searchInput}
          />

          {search && (
            <button
              type="button"
              style={styles.clearButton}
              onClick={() => {
                setSearch("");
                setFilteredData(properties);
              }}
            >
              ×
            </button>
          )}
        </div>

        {/* TOTAL */}

        <div style={styles.resultHeader}>
          <div>
            <p style={styles.totalText}>
              Total Properties
            </p>

            <h2 style={styles.totalNumber}>
              {filteredData.length}
            </h2>
          </div>

          <div style={styles.resultBadge}>
            Properties
          </div>
        </div>

        {/* LIST */}

        {filteredData.length === 0 ? (
          <div style={styles.emptyContainer}>
            <div style={styles.emptyIcon}>
              <FiHome
                size={45}
                color="#94A3B8"
              />
            </div>

            <h2 style={styles.emptyTitle}>
              No Properties Found
            </h2>

            <p style={styles.emptyText}>
              Try searching with a different
              location or price.
            </p>
          </div>
        ) : (
          <div style={styles.propertyGrid}>
            {filteredData.map((item) => (
              <PropertyCard
                key={item.id}
                item={item}
                onDetails={handleDetails}
                onWhatsApp={sendWhatsApp}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default NearbyProperties;

/* =====================================================
   PROPERTY CARD
===================================================== */

const PropertyCard = ({
  item,
  onDetails,
  onWhatsApp,
}) => {
  const [activeImage, setActiveImage] =
    useState(0);

  const images =
    item.imageUrls?.length > 0
      ? item.imageUrls
      : item.imageUrl
      ? [item.imageUrl]
      : [];

  const nextImage = (e) => {
    e.stopPropagation();

    if (images.length <= 1) return;

    setActiveImage((prev) =>
      prev === images.length - 1
        ? 0
        : prev + 1
    );
  };

  const previousImage = (e) => {
    e.stopPropagation();

    if (images.length <= 1) return;

    setActiveImage((prev) =>
      prev === 0
        ? images.length - 1
        : prev - 1
    );
  };

  return (
    <div
      style={styles.card}
      onClick={() => onDetails(item)}
    >

      {/* IMAGE */}

      <div style={styles.imageContainer}>

        {images.length > 0 ? (
          <img
            src={images[activeImage]}
            alt={
              item.name ||
              "Property"
            }
            style={styles.image}
          />
        ) : (
          <div style={styles.noImage}>
            <FiHome size={45} />
            <span>No Image</span>
          </div>
        )}

        {/* IMAGE CONTROLS */}

        {images.length > 1 && (
          <>
            <button
              type="button"
              style={{
                ...styles.imageArrow,
                left: 10,
              }}
              onClick={previousImage}
            >
              <FiChevronLeft size={20} />
            </button>

            <button
              type="button"
              style={{
                ...styles.imageArrow,
                right: 10,
              }}
              onClick={nextImage}
            >
              <FiChevronRight size={20} />
            </button>

            {/* DOTS */}

            <div
              style={
                styles.imageDots
              }
            >
              {images.map(
                (_, index) => (
                  <span
                    key={index}
                    style={{
                      ...styles.dot,
                      ...(activeImage ===
                      index
                        ? styles.activeDot
                        : {}),
                    }}
                  />
                )
              )}
            </div>
          </>
        )}

        {/* PROPERTY TAG */}

        <div style={styles.propertyTag}>
          Nearby
        </div>

      </div>

      {/* CONTENT */}

      <div style={styles.cardContent}>

        <h3 style={styles.name}>
          {item.name ||
            "Property"}
        </h3>

        <div style={styles.price}>
          ₹ {item.price}
        </div>

        <div style={styles.infoRow}>
          <FiMapPin
            size={17}
            color="#64748B"
          />

          <span>
            {item.location ||
              "Location not available"}
          </span>
        </div>

        <div style={styles.infoRow}>
          <FiPhone
            size={16}
            color="#64748B"
          />

          <span>
            {item.phone ||
              "Phone not available"}
          </span>
        </div>

        {item.description && (
          <p style={styles.description}>
            {item.description}
          </p>
        )}

        {/* ACTION */}

        <button
          type="button"
          style={styles.whatsappBtn}
          onClick={(e) => {
            e.stopPropagation();
            onWhatsApp(item);
          }}
        >
          <FiMessageCircle size={19} />

          <span>
            Book Enquiry
          </span>
        </button>

      </div>
    </div>
  );
};

/* =====================================================
   STYLES
===================================================== */

const styles = {
  container: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #F5F7FB 0%, #EEF2FF 100%)",
  },

  header: {
    minHeight: 82,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "15px 30px",
    borderBottom:
      "1px solid #E5E7EB",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: 25,
    fontWeight: 800,
    color: "#111827",
  },

  headerSubtitle: {
    margin: "5px 0 0",
    color: "#64748B",
    fontSize: 14,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    background:
      "linear-gradient(135deg, #11998E, #38EF7D)",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    width: "100%",
    maxWidth: 1200,
    margin: "0 auto",
    padding: "25px 20px 80px",
    boxSizing: "border-box",
  },

  searchBox: {
    width: "100%",
    height: 55,
    background: "#FFFFFF",
    borderRadius: 15,
    border:
      "1px solid #E2E8F0",
    display: "flex",
    alignItems: "center",
    padding: "0 15px",
    boxSizing: "border-box",
    boxShadow:
      "0 4px 14px rgba(0,0,0,0.05)",
  },

  searchInput: {
    flex: 1,
    height: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    marginLeft: 10,
    fontSize: 15,
    color: "#111827",
  },

  clearButton: {
    width: 28,
    height: 28,
    border: "none",
    borderRadius: "50%",
    background: "#E2E8F0",
    color: "#475569",
    fontSize: 20,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  resultHeader: {
    marginTop: 18,
    marginBottom: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  totalText: {
    margin: 0,
    color: "#64748B",
    fontSize: 13,
  },

  totalNumber: {
    margin: "2px 0 0",
    fontSize: 22,
    color: "#111827",
  },

  resultBadge: {
    padding:
      "8px 14px",
    borderRadius: 20,
    background: "#DCFCE7",
    color: "#15803D",
    fontSize: 13,
    fontWeight: 700,
  },

  propertyGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fill, minmax(300px, 1fr))",
    gap: 22,
  },

  card: {
    background: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    border:
      "1px solid #E5E7EB",
    boxShadow:
      "0 6px 18px rgba(0,0,0,0.07)",
    cursor: "pointer",
    transition:
      "transform 0.25s ease, box-shadow 0.25s ease",
  },

  imageContainer: {
    position: "relative",
    width: "100%",
    height: 230,
    background: "#F1F5F9",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  noImage: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    color: "#94A3B8",
  },

  propertyTag: {
    position: "absolute",
    top: 12,
    left: 12,
    background:
      "rgba(17,24,39,0.75)",
    color: "#FFFFFF",
    padding:
      "6px 11px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
  },

  imageArrow: {
    position: "absolute",
    top: "50%",
    transform:
      "translateY(-50%)",
    width: 36,
    height: 36,
    border: "none",
    borderRadius: "50%",
    background:
      "rgba(255,255,255,0.9)",
    color: "#334155",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 2,
  },

  imageDots: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    display: "flex",
    justifyContent: "center",
    gap: 5,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background:
      "rgba(255,255,255,0.6)",
  },

  activeDot: {
    width: 20,
    borderRadius: 10,
    background: "#FFFFFF",
  },

  cardContent: {
    padding: 16,
  },

  name: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
    color: "#111827",
  },

  price: {
    margin:
      "7px 0 12px",
    fontSize: 20,
    fontWeight: 900,
    color: "#11998E",
  },

  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    fontSize: 14,
    color: "#475569",
  },

  description: {
    margin:
      "12px 0 0",
    fontSize: 14,
    lineHeight: 1.5,
    color: "#64748B",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },

  whatsappBtn: {
    width: "100%",
    height: 45,
    marginTop: 15,
    border: "none",
    borderRadius: 11,
    background: "#25D366",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer",
  },

  emptyContainer: {
    minHeight: 400,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },

  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: "50%",
    background: "#E2E8F0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    margin:
      "18px 0 5px",
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94A3B8",
    fontSize: 14,
  },

  loaderContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "#F5F7FB",
  },

  loader: {
    width: 42,
    height: 42,
    borderRadius: "50%",
    border:
      "4px solid #E2E8F0",
    borderTop:
      "4px solid #11998E",
    animation:
      "spin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 14,
  },
};