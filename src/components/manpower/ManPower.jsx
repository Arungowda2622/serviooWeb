import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiX,
  FiArrowLeft,
  FiUser,
  FiPhone,
  FiBriefcase,
  FiMapPin,
  FiFileText,
  FiMessageCircle,
  FiLoader,
} from "react-icons/fi";
import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";
import { waitForAuthUser } from "../utils/authUtils";

const injectManPowerStyles = () => {
  if (typeof document === "undefined") return;
  if (document.getElementById("manpower-spin-keyframes")) return;

  const style = document.createElement("style");
  style.id = "manpower-spin-keyframes";
  style.textContent = `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
};

const ManPower = () => {
  const navigate = useNavigate();

  useEffect(() => {
    injectManPowerStyles();
  }, []);

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [manPowerType, setManPowerType] = useState(null);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");

  const [manPowerData, setManPowerData] = useState([]);
  const [filteredManPowerData, setFilteredManPowerData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // =========================
  // Fetch Manpower Types
  // =========================

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "manpower_types"),
      (snapshot) => {
        const list = [];

        snapshot.forEach((doc) => {
          const data = doc.data();

          list.push({
            id: doc.id,
            label: data.name,
            value: data.name,
          });
        });

        setManPowerData(list);
        setFilteredManPowerData(list);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore Error:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // =========================
  // Search
  // =========================

  const handleSearch = (text) => {
    setSearchText(text);

    if (!text.trim()) {
      setFilteredManPowerData(manPowerData);
      return;
    }

    const filtered = manPowerData.filter((item) =>
      item.label?.toLowerCase().includes(text.toLowerCase())
    );

    setFilteredManPowerData(filtered);
  };

  // =========================
  // Select Manpower Type
  // =========================

  const handleSelectManPower = (item) => {
    setManPowerType(item.value);
  };

  // =========================
  // Back to Types
  // =========================

  const handleBack = () => {
    setManPowerType(null);
    setSearchText("");
    setFilteredManPowerData(manPowerData);
  };

  // =========================
  // Submit Form
  // =========================

  const submitForm = async () => {
    if (isSubmitting) return;

    if (
      !name.trim() ||
      !phoneNumber.trim() ||
      !manPowerType ||
      !description.trim() ||
      !address.trim()
    ) {
      window.alert("Please fill all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await waitForAuthUser();

      if (!user) {
        window.alert(
          "Unable to get your account. Please try again."
        );
        return;
      }

      // Same Firestore booking logic as React Native
      await addDoc(collection(db, "manpowerBookings"), {
        userId: user.uid,
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        manPowerType,
        description: description.trim(),
        address: address.trim(),
        status: "pending",
        submittedVia: "whatsapp",
        createdAt: serverTimestamp(),
      });

      // Same WhatsApp recipient and message
      const whatsappNumber = "916362775151";

      const message = `ManPower Request

Name: ${name.trim()}
Phone: ${phoneNumber.trim()}
ManPower Type: ${manPowerType}
Address: ${address.trim()}
Description: ${description.trim()}`;

      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        message
      )}`;

      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("ManPower booking error:", error);
      window.alert(
        "Unable to save your request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Header */}

      <div style={styles.header}>
        <button
          style={styles.backButton}
          onClick={() => navigate("/")}
          type="button"
        >
          <FiArrowLeft size={20} />
        </button>

        <div>
          <h2 style={styles.headerTitle}>Man Power</h2>
          <p style={styles.headerSubtitle}>
            Find the right manpower for your work
          </p>
        </div>
      </div>

      {/* ========================= */}
      {/* Manpower Type Selection */}
      {/* ========================= */}

      {!manPowerType && (
        <div style={styles.content}>
          <div style={styles.sectionHeader}>
            <div>
              <h1 style={styles.heading}>Find Man Power</h1>
              <p style={styles.description}>
                Select the type of manpower you need
              </p>
            </div>
          </div>

          {/* Search */}

          {!loading && (
            <div style={styles.searchContainer}>
              <FiSearch size={21} color="#64748B" />

              <input
                type="text"
                placeholder="Search manpower type..."
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                style={styles.searchInput}
              />

              {searchText.length > 0 && (
                <button
                  type="button"
                  style={styles.clearButton}
                  onClick={() => {
                    setSearchText("");
                    setFilteredManPowerData(manPowerData);
                  }}
                >
                  <FiX size={20} />
                </button>
              )}
            </div>
          )}

          {/* Loading */}

          {loading ? (
            <div style={styles.loaderContainer}>
              <FiLoader
                size={32}
                color="#007AFF"
                style={styles.loaderIcon}
              />

              <p style={styles.loaderText}>
                Loading manpower types...
              </p>
            </div>
          ) : (
            /* Manpower List */
            <div style={styles.list}>
              {filteredManPowerData.length > 0 ? (
                filteredManPowerData.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    style={styles.itemCard}
                    onClick={() => handleSelectManPower(item)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform =
                        "translateY(-3px)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 20px rgba(0,0,0,0.12)";
                      e.currentTarget.style.borderColor = "#007AFF";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform =
                        "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 3px 10px rgba(0,0,0,0.06)";
                      e.currentTarget.style.borderColor = "#E5E7EB";
                    }}
                  >
                    <div style={styles.itemIcon}>
                      <FiBriefcase size={22} color="#007AFF" />
                    </div>

                    <span style={styles.itemTitle}>
                      {item.label}
                    </span>

                    <span style={styles.itemArrow}>→</span>
                  </button>
                ))
              ) : (
                <div style={styles.emptyContainer}>
                  <FiSearch size={40} color="#CBD5E1" />

                  <p style={styles.emptyText}>
                    No manpower types found
                  </p>

                  <p style={styles.emptySubText}>
                    Try searching with another name
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================= */}
      {/* Manpower Form */}
      {/* ========================= */}

      {manPowerType && (
        <div style={styles.content}>
          {/* Back */}

          <button
            type="button"
            style={styles.backToTypes}
            onClick={handleBack}
          >
            <FiArrowLeft size={18} />
            Back to Types
          </button>

          <div style={styles.formCard}>
            <div style={styles.formHeader}>
              <div style={styles.formIcon}>
                <FiBriefcase size={28} color="#007AFF" />
              </div>

              <div>
                <h1 style={styles.formTitle}>
                  ManPower Details
                </h1>

                <p style={styles.formSubtitle}>
                  Enter your requirements
                </p>
              </div>
            </div>

            {/* Name */}

            <Input
              icon={<FiUser />}
              placeholder="Your Name *"
              value={name}
              onChange={setName}
            />

            {/* Phone */}

            <Input
              icon={<FiPhone />}
              placeholder="Contact Number *"
              type="tel"
              value={phoneNumber}
              onChange={setPhoneNumber}
            />

            {/* Manpower Type */}

            <Input
              icon={<FiBriefcase />}
              value={manPowerType}
              disabled
            />

            {/* Address */}

            <Input
              icon={<FiMapPin />}
              placeholder="Address *"
              value={address}
              onChange={setAddress}
              multiline
              height={90}
            />

            {/* Description */}

            <Input
              icon={<FiFileText />}
              placeholder="Work Description *"
              value={description}
              onChange={setDescription}
              multiline
              height={120}
            />

            {/* Submit */}

            <button
              type="button"
              style={{
                ...styles.submitButton,
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
              onClick={submitForm}
              disabled={isSubmitting}
              onMouseEnter={(e) => {
                if (isSubmitting) return;
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 8px 18px rgba(37,211,102,0.3)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {isSubmitting ? (
                <FiLoader
                  size={22}
                  style={{ animation: "spin 1s linear infinite" }}
                />
              ) : (
                <FiMessageCircle size={22} />
              )}

              <span>
                {isSubmitting ? "Saving..." : "Send via WhatsApp"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManPower;

/* =====================================================
   Reusable Input
===================================================== */

const Input = ({
  icon,
  placeholder,
  value,
  onChange,
  type = "text",
  disabled = false,
  multiline = false,
  height = 52,
}) => {
  return (
    <div
      style={{
        ...styles.inputContainer,
        height: multiline ? height : 52,
        alignItems: multiline ? "flex-start" : "center",
        paddingTop: multiline ? 13 : 0,
      }}
    >
      <span style={styles.inputIcon}>{icon}</span>

      {multiline ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          style={{
            ...styles.input,
            resize: "none",
            height: height - 26,
            paddingTop: 0,
          }}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          style={styles.input}
        />
      )}
    </div>
  );
};

/* =====================================================
   Styles
===================================================== */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F4F6F8",
    boxSizing: "border-box",
  },

  /* Header */

  header: {
    height: 76,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: "0 24px",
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

  /* Content */

  content: {
    width: "100%",
    maxWidth: 900,
    margin: "0 auto",
    padding: "35px 20px 60px",
    boxSizing: "border-box",
  },

  sectionHeader: {
    marginBottom: 25,
  },

  heading: {
    margin: 0,
    fontSize: 30,
    fontWeight: 800,
    color: "#111827",
  },

  description: {
    margin: "7px 0 0",
    fontSize: 15,
    color: "#64748B",
  },

  /* Search */

  searchContainer: {
    width: "100%",
    height: 54,
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    padding: "0 15px",
    boxSizing: "border-box",
    marginBottom: 20,
    boxShadow: "0 3px 10px rgba(0,0,0,0.05)",
  },

  searchInput: {
    flex: 1,
    height: "100%",
    border: "none",
    outline: "none",
    fontSize: 15,
    color: "#111827",
    marginLeft: 10,
    background: "transparent",
  },

  clearButton: {
    border: "none",
    background: "transparent",
    color: "#94A3B8",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  /* List */

  list: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 15,
  },

  itemCard: {
    width: "100%",
    minHeight: 85,
    background: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: 15,
    padding: "15px 18px",
    display: "flex",
    alignItems: "center",
    gap: 15,
    cursor: "pointer",
    textAlign: "left",
    boxSizing: "border-box",
    transition:
      "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
    boxShadow: "0 3px 10px rgba(0,0,0,0.06)",
  },

  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    background: "#EFF6FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
  },

  itemArrow: {
    fontSize: 20,
    color: "#94A3B8",
  },

  /* Loader */

  loaderContainer: {
    minHeight: 300,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  loaderIcon: {
    animation: "spin 1s linear infinite",
  },

  loaderText: {
    marginTop: 12,
    fontSize: 15,
    color: "#64748B",
  },

  /* Empty */

  emptyContainer: {
    minHeight: 300,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyText: {
    margin: "15px 0 5px",
    fontSize: 17,
    fontWeight: 700,
    color: "#475569",
  },

  emptySubText: {
    margin: 0,
    fontSize: 14,
    color: "#94A3B8",
  },

  /* Back */

  backToTypes: {
    border: "none",
    background: "transparent",
    color: "#007AFF",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 7,
    padding: "5px 0",
    marginBottom: 20,
  },

  /* Form */

  formCard: {
    background: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
    border: "1px solid #E5E7EB",
  },

  formHeader: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    marginBottom: 25,
  },

  formIcon: {
    width: 55,
    height: 55,
    borderRadius: 15,
    background: "#EFF6FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  formTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
    color: "#111827",
  },

  formSubtitle: {
    margin: "4px 0 0",
    fontSize: 14,
    color: "#64748B",
  },

  /* Input */

  inputContainer: {
    width: "100%",
    display: "flex",
    border: "1px solid #E2E8F0",
    borderRadius: 12,
    padding: "0 14px",
    marginBottom: 14,
    background: "#FAFAFA",
    boxSizing: "border-box",
    transition: "border-color 0.2s ease",
  },

  inputIcon: {
    color: "#64748B",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  input: {
    flex: 1,
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
    marginLeft: 11,
    fontSize: 15,
    color: "#111827",
    fontFamily: "inherit",
  },

  /* Submit */

  submitButton: {
    width: "100%",
    height: 54,
    border: "none",
    borderRadius: 13,
    background: "#25D366",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer",
    marginTop: 8,
    transition:
      "transform 0.2s ease, box-shadow 0.2s ease",
  },
};