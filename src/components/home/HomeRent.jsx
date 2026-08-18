import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiMapPin,
  FiHome,
  FiPhone,
  FiChevronLeft,
  FiChevronRight,
  FiMessageCircle,
} from "react-icons/fi";
import { collection, onSnapshot } from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";

const HomeRent = () => {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Track current image for each property
  const [currentImages, setCurrentImages] = useState({});

  /* ==========================================
     FETCH HOME RENT DATA
  ========================================== */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "homeRent"),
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
        console.error("Firestore Error:", error);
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

    const searchText = text.toLowerCase();

    const filtered = properties.filter((item) => {
      const name = item.name?.toLowerCase() || "";
      const location = item.location?.toLowerCase() || "";
      const bhk = item.bhk?.toString().toLowerCase() || "";
      const rent = item.rent?.toString() || "";

      return (
        name.includes(searchText) ||
        location.includes(searchText) ||
        bhk.includes(searchText) ||
        rent.includes(searchText)
      );
    });

    setFilteredData(filtered);
  };

  /* ==========================================
     WHATSAPP ENQUIRY
  ========================================== */

  const sendWhatsApp = (item) => {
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
     PROPERTY DETAILS
  ========================================== */

  const handleDetails = (item) => {
    navigate("/HomeRentDetails", {
      state: {
        item,
      },
    });
  };

  /* ==========================================
     GET IMAGES
  ========================================== */

  const getImages = (item) => {
    if (item.imageUrls?.length > 0) {
      return item.imageUrls;
    }

    if (item.imageUrl) {
      return [item.imageUrl];
    }

    return [];
  };

  /* ==========================================
     NEXT IMAGE
  ========================================== */

  const nextImage = (e, propertyId, images) => {
    e.stopPropagation();

    if (images.length <= 1) return;

    setCurrentImages((prev) => {
      const currentIndex = prev[propertyId] || 0;

      return {
        ...prev,
        [propertyId]:
          currentIndex === images.length - 1
            ? 0
            : currentIndex + 1,
      };
    });
  };

  /* ==========================================
     PREVIOUS IMAGE
  ========================================== */

  const previousImage = (e, propertyId, images) => {
    e.stopPropagation();

    if (images.length <= 1) return;

    setCurrentImages((prev) => {
      const currentIndex = prev[propertyId] || 0;

      return {
        ...prev,
        [propertyId]:
          currentIndex === 0
            ? images.length - 1
            : currentIndex - 1,
      };
    });
  };

  /* ==========================================
     LOADING
  ========================================== */

  if (loading) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.spinner}></div>

        <p style={styles.loaderText}>
          Loading properties...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.container}>

      {/* =====================================
          HEADER
      ===================================== */}

      <div style={styles.header}>
        <button
          type="button"
          style={styles.backButton}
          onClick={() => navigate("/")}
        >
          <FiChevronLeft size={22} />
        </button>

        <div>
          <h1 style={styles.headerTitle}>
            Home Rent Properties
          </h1>

          <p style={styles.headerSubtitle}>
            Find your perfect home
          </p>
        </div>
      </div>

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <div style={styles.mainContent}>

        {/* SEARCH */}

        <div style={styles.searchBox}>
          <FiSearch size={21} color="#777" />

          <input
            type="text"
            placeholder="Search by location, BHK, price..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            style={styles.searchInput}
          />

          {search && (
            <button
              type="button"
              style={styles.clearSearch}
              onClick={() => handleSearch("")}
            >
              ×
            </button>
          )}
        </div>

        {/* TOTAL */}

        <div style={styles.totalRow}>
          <p style={styles.totalText}>
            <strong>{filteredData.length}</strong>{" "}
            Properties Found
          </p>
        </div>

        {/* =====================================
            PROPERTY GRID
        ===================================== */}

        {filteredData.length > 0 ? (
          <div style={styles.propertyGrid}>
            {filteredData.map((item) => {
              const images = getImages(item);

              const currentIndex =
                currentImages[item.id] || 0;

              const currentImage =
                images[currentIndex];

              return (
                <div
                  key={item.id}
                  style={styles.card}
                  onClick={() => handleDetails(item)}
                >

                  {/* IMAGE */}

                  {images.length > 0 ? (
                    <div style={styles.imageContainer}>

                      <img
                        src={currentImage}
                        alt={item.name || "Property"}
                        style={styles.image}
                      />

                      {/* Image Navigation */}

                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            style={{
                              ...styles.imageButton,
                              left: 10,
                            }}
                            onClick={(e) =>
                              previousImage(
                                e,
                                item.id,
                                images
                              )
                            }
                          >
                            <FiChevronLeft size={20} />
                          </button>

                          <button
                            type="button"
                            style={{
                              ...styles.imageButton,
                              right: 10,
                            }}
                            onClick={(e) =>
                              nextImage(
                                e,
                                item.id,
                                images
                              )
                            }
                          >
                            <FiChevronRight size={20} />
                          </button>

                          {/* Dots */}

                          <div style={styles.dots}>
                            {images.map((_, index) => (
                              <span
                                key={index}
                                style={{
                                  ...styles.dot,
                                  ...(index === currentIndex
                                    ? styles.activeDot
                                    : {}),
                                }}
                              />
                            ))}
                          </div>
                        </>
                      )}

                      {/* BHK Badge */}

                      {item.bhk && (
                        <div style={styles.bhkBadge}>
                          <FiHome size={14} />
                          {item.bhk} BHK
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={styles.noImage}>
                      <FiHome
                        size={50}
                        color="#CBD5E1"
                      />

                      <span>No Image Available</span>
                    </div>
                  )}

                  {/* CONTENT */}

                  <div style={styles.content}>

                    <h2 style={styles.name}>
                      {item.name || "Property"}
                    </h2>

                    <p style={styles.price}>
                      ₹ {item.rent}{" "}
                      <span>/ month</span>
                    </p>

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
                      <FiHome
                        size={17}
                        color="#64748B"
                      />

                      <span>
                        {item.bhk} BHK
                      </span>
                    </div>

                    {item.phone && (
                      <div style={styles.infoRow}>
                        <FiPhone
                          size={17}
                          color="#64748B"
                        />

                        <span>
                          {item.phone}
                        </span>
                      </div>
                    )}

                    {item.description && (
                      <p style={styles.description}>
                        {item.description}
                      </p>
                    )}

                    {/* ENQUIRY */}

                    <button
                      type="button"
                      style={styles.whatsappBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        sendWhatsApp(item);
                      }}
                    >
                      <FiMessageCircle size={20} />

                      <span>
                        Book Enquiry
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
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
              location, BHK or price.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomeRent;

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

  backButton: {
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
    maxWidth: 1200,
    margin: "0 auto",
    padding: "25px 20px 70px",
    boxSizing: "border-box",
  },

  /* SEARCH */

  searchBox: {
    width: "100%",
    height: 55,
    background: "#FFFFFF",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    padding: "0 15px",
    boxSizing: "border-box",
    border: "1px solid #E2E8F0",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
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

  clearSearch: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    border: "none",
    background: "#E2E8F0",
    color: "#64748B",
    fontSize: 20,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  /* TOTAL */

  totalRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    margin: "15px 0",
  },

  totalText: {
    margin: 0,
    color: "#64748B",
    fontSize: 14,
  },

  /* GRID */

  propertyGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fill, minmax(320px, 1fr))",
    gap: 22,
  },

  /* CARD */

  card: {
    background: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    cursor: "pointer",
    border: "1px solid #E5E7EB",
    boxShadow: "0 6px 18px rgba(0,0,0,0.07)",
    transition:
      "transform 0.25s ease, box-shadow 0.25s ease",
  },

  /* IMAGE */

  imageContainer: {
    width: "100%",
    height: 230,
    position: "relative",
    overflow: "hidden",
    background: "#E2E8F0",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  /* IMAGE BUTTON */

  imageButton: {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    width: 38,
    height: 38,
    borderRadius: "50%",
    border: "none",
    background: "rgba(0,0,0,0.45)",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  /* DOTS */

  dots: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    display: "flex",
    justifyContent: "center",
    gap: 5,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.6)",
  },

  activeDot: {
    width: 18,
    borderRadius: 5,
    background: "#FFFFFF",
  },

  /* BHK BADGE */

  bhkBadge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    display: "flex",
    alignItems: "center",
    gap: 5,
    background: "rgba(0,0,0,0.55)",
    color: "#FFFFFF",
    padding: "6px 10px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700,
  },

  /* NO IMAGE */

  noImage: {
    width: "100%",
    height: 230,
    background: "#F1F5F9",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    color: "#94A3B8",
    fontSize: 14,
  },

  /* CONTENT */

  content: {
    padding: 18,
  },

  name: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
    color: "#111827",
  },

  price: {
    margin: "6px 0 14px",
    fontSize: 19,
    fontWeight: 800,
    color: "#FF7E5F",
  },

  priceSpan: {
    fontSize: 13,
    fontWeight: 500,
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
    margin: "13px 0 0",
    fontSize: 14,
    lineHeight: 1.5,
    color: "#64748B",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },

  /* WHATSAPP */

  whatsappBtn: {
    width: "100%",
    height: 46,
    border: "none",
    borderRadius: 11,
    marginTop: 17,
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

  /* EMPTY */

  emptyContainer: {
    minHeight: 400,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: "50%",
    background: "#E2E8F0",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    margin: "18px 0 5px",
    fontSize: 20,
    color: "#475569",
  },

  emptyText: {
    margin: 0,
    maxWidth: 350,
    fontSize: 14,
    lineHeight: 1.5,
    color: "#94A3B8",
  },

  /* LOADER */

  loaderContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    background: "#F5F7FB",
  },

  spinner: {
    width: 38,
    height: 38,
    border: "4px solid #E2E8F0",
    borderTop: "4px solid #FF7E5F",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  loaderText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 14,
  },
};