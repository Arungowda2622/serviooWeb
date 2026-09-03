import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiX,
  FiUser,
  FiPhone,
  FiTool,
  FiMapPin,
  FiFileText,
  FiMessageCircle,
  FiArrowLeft,
  FiLoader,
  FiBriefcase,
} from "react-icons/fi";
import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";
import { waitForAuthUser } from "../utils/authUtils";

const Services = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [serviceType, setServiceType] = useState(null);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");

  const [serviceData, setServiceData] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);


  /* ==========================================
     FETCH SERVICES
  ========================================== */

  useEffect(() => {
    setLoading(true);

    const unsubscribe = onSnapshot(
      collection(db, "services"),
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

        setServiceData(list);
        setFilteredServices(list);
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
    setSearchText(text);

    if (!text.trim()) {
      setFilteredServices(serviceData);
      return;
    }

    const searchValue = text.toLowerCase();

    const filtered = serviceData.filter((item) =>
      item.label?.toLowerCase().includes(searchValue)
    );

    setFilteredServices(filtered);
  };

  /* ==========================================
     SELECT SERVICE
  ========================================== */

  const handleSelectService = (item) => {
    setServiceType(item.value);
    setSearchText("");
  };

  /* ==========================================
     CHANGE SERVICE
  ========================================== */

  const handleChangeService = () => {
    setServiceType(null);
    setSearchText("");
    setFilteredServices(serviceData);
  };

  /* ==========================================
     SUBMIT FORM
  ========================================== */

  const submitForm = async () => {
    if (isSubmitting) return;

    if (
      !name.trim() ||
      !phoneNumber.trim() ||
      !serviceType ||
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
        window.alert("Unable to get your account. Please try again.");
        return;
      }

      // Same Firestore booking logic as React Native.
      await addDoc(collection(db, "serviceBookings"), {
        userId: user.uid,
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        serviceType,
        description: description.trim(),
        address: address.trim(),
        status: "pending",
        submittedVia: "whatsapp",
        createdAt: serverTimestamp(),
      });

      // React Native uses whatsapp://. On the web use wa.me.
      const whatsappNumber = "916362775151";

      const message = `🛠 Service Request

👤 Name: ${name.trim()}
📞 Phone: ${phoneNumber.trim()}
🧰 Service Type: ${serviceType}
📍 Address: ${address.trim()}
📝 Description: ${description.trim()}`;

      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        message
      )}`;

      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Service booking error:", error);
      window.alert("Unable to save your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>

      {/* =====================================
          HEADER
      ===================================== */}

      <div style={styles.header}>

        <button
          type="button"
          style={styles.headerBackButton}
          onClick={() => navigate("/")}
        >
          <FiArrowLeft size={21} />
        </button>

        <div>
          <h1 style={styles.headerTitle}>
            Other Services
          </h1>

          <p style={styles.headerSubtitle}>
            Find the right service for your needs
          </p>
        </div>

      </div>

      {/* =====================================
          SERVICE SELECTION
      ===================================== */}

      {!serviceType && (
        <div style={styles.content}>

          <div style={styles.headingSection}>
            <div style={styles.headingIcon}>
              <FiTool
                size={27}
                color="#7F00FF"
              />
            </div>

            <div>
              <h2 style={styles.heading}>
                Find a Service
              </h2>

              <p style={styles.headingDescription}>
                Select the service you need
              </p>
            </div>
          </div>

          {loading ? (
            /* LOADING */
            <div style={styles.loaderContainer}>

              <div style={styles.spinner}>
                <FiLoader size={30} />
              </div>

              <p style={styles.loadingText}>
                Loading Services...
              </p>

            </div>
          ) : (
            <>

              {/* SEARCH */}

              <div style={styles.searchContainer}>

                <FiSearch
                  size={21}
                  color="#64748B"
                />

                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchText}
                  onChange={(e) =>
                    handleSearch(e.target.value)
                  }
                  style={styles.searchInput}
                />

                {searchText.length > 0 && (
                  <button
                    type="button"
                    style={styles.clearButton}
                    onClick={() => {
                      setSearchText("");
                      setFilteredServices(
                        serviceData
                      );
                    }}
                  >
                    <FiX size={20} />
                  </button>
                )}

              </div>

              {/* SERVICE LIST */}

              {filteredServices.length > 0 ? (
                <div style={styles.serviceList}>

                  {filteredServices.map(
                    (item) => (
                      <button
                        key={item.id}
                        type="button"
                        style={styles.itemCard}
                        onClick={() =>
                          handleSelectService(item)
                        }
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform =
                            "translateY(-3px)";

                          e.currentTarget.style.boxShadow =
                            "0 8px 20px rgba(0,0,0,0.10)";

                          e.currentTarget.style.borderColor =
                            "#7F00FF";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform =
                            "translateY(0)";

                          e.currentTarget.style.boxShadow =
                            "0 3px 10px rgba(0,0,0,0.05)";

                          e.currentTarget.style.borderColor =
                            "#E5E7EB";
                        }}
                      >

                        <div style={styles.itemIcon}>
                          <FiBriefcase
                            size={21}
                            color="#7F00FF"
                          />
                        </div>

                        <span
                          style={styles.itemText}
                        >
                          {item.label}
                        </span>

                        <span
                          style={styles.itemArrow}
                        >
                          →
                        </span>

                      </button>
                    )
                  )}

                </div>
              ) : (
                /* NO RESULTS */

                <div style={styles.emptyContainer}>

                  <FiSearch
                    size={42}
                    color="#CBD5E1"
                  />

                  <h3 style={styles.emptyTitle}>
                    No services found
                  </h3>

                  <p style={styles.emptyText}>
                    Try searching with another
                    service name.
                  </p>

                </div>
              )}

            </>
          )}

        </div>
      )}

      {/* =====================================
          SERVICE FORM
      ===================================== */}

      {serviceType && (
        <div style={styles.content}>

          {/* CHANGE SERVICE */}

          <button
            type="button"
            style={styles.changeService}
            onClick={handleChangeService}
          >
            <FiArrowLeft size={17} />
            Change Service
          </button>

          {/* FORM CARD */}

          <div style={styles.card}>

            {/* FORM HEADER */}

            <div style={styles.formHeader}>

              <div style={styles.formIcon}>
                <FiTool
                  size={27}
                  color="#7F00FF"
                />
              </div>

              <div>
                <h2 style={styles.formTitle}>
                  Service Details
                </h2>

                <p style={styles.formSubtitle}>
                  Tell us what service you need
                </p>
              </div>

            </div>

            {/* NAME */}

            <Input
              icon={<FiUser />}
              placeholder="Your Name *"
              value={name}
              onChange={setName}
            />

            {/* PHONE */}

            <Input
              icon={<FiPhone />}
              placeholder="Contact Number *"
              type="tel"
              value={phoneNumber}
              onChange={setPhoneNumber}
            />

            {/* SERVICE TYPE */}

            <Input
              icon={<FiTool />}
              placeholder="Service Type"
              value={serviceType}
              disabled
            />

            {/* ADDRESS */}

            <Input
              icon={<FiMapPin />}
              placeholder="Address *"
              value={address}
              onChange={setAddress}
              multiline
              height={90}
            />

            {/* DESCRIPTION */}

            <Input
              icon={<FiFileText />}
              placeholder="Service Description *"
              value={description}
              onChange={setDescription}
              multiline
              height={120}
            />

            {/* WHATSAPP */}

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
                  "0 8px 20px rgba(37,211,102,0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {isSubmitting ? (
                <FiLoader
                  size={22}
                  style={{ animation: "services-spin 1s linear infinite" }}
                />
              ) : (
                <FiMessageCircle size={22} />
              )}

              <span>{isSubmitting ? "Saving..." : "Send via WhatsApp"}</span>
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default Services;

/* =====================================================
   REUSABLE INPUT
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
        alignItems: multiline
          ? "flex-start"
          : "center",
        paddingTop: multiline ? 13 : 0,
      }}
    >

      <span style={styles.inputIcon}>
        {icon}
      </span>

      {multiline ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={(e) =>
            onChange?.(e.target.value)
          }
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
          onChange={(e) =>
            onChange?.(e.target.value)
          }
          disabled={disabled}
          style={styles.input}
        />
      )}

    </div>
  );
};

/* =====================================================
   STYLES
===================================================== */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F4F6F8",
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
    boxShadow:
      "0 2px 8px rgba(0,0,0,0.04)",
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

  /* CONTENT */

  content: {
    width: "100%",
    maxWidth: 850,
    margin: "0 auto",
    padding: "35px 20px 70px",
    boxSizing: "border-box",
  },

  /* HEADING */

  headingSection: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginBottom: 25,
  },

  headingIcon: {
    width: 54,
    height: 54,
    borderRadius: 15,
    background: "#F3E8FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  heading: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: "#111827",
  },

  headingDescription: {
    margin: "4px 0 0",
    fontSize: 14,
    color: "#64748B",
  },

  /* SEARCH */

  searchContainer: {
    width: "100%",
    height: 55,
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    padding: "0 15px",
    boxSizing: "border-box",
    marginBottom: 20,
    boxShadow:
      "0 3px 10px rgba(0,0,0,0.05)",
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
    width: 30,
    height: 30,
    border: "none",
    background: "transparent",
    color: "#94A3B8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  /* SERVICE LIST */

  serviceList: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 15,
  },

  itemCard: {
    minHeight: 80,
    borderRadius: 15,
    border: "1px solid #E5E7EB",
    background: "#FFFFFF",
    padding: "14px 17px",
    display: "flex",
    alignItems: "center",
    gap: 13,
    cursor: "pointer",
    textAlign: "left",
    boxSizing: "border-box",
    transition:
      "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
    boxShadow:
      "0 3px 10px rgba(0,0,0,0.05)",
  },

  itemIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    background: "#F3E8FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  itemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
  },

  itemArrow: {
    fontSize: 20,
    color: "#94A3B8",
  },

  /* LOADING */

  loaderContainer: {
    minHeight: 350,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },

  spinner: {
    width: 45,
    height: 45,
    borderRadius: "50%",
    background: "#F3E8FF",
    color: "#7F00FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#64748B",
  },

  /* EMPTY */

  emptyContainer: {
    minHeight: 300,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },

  emptyTitle: {
    margin: "15px 0 5px",
    fontSize: 18,
    fontWeight: 700,
    color: "#475569",
  },

  emptyText: {
    margin: 0,
    fontSize: 14,
    color: "#94A3B8",
  },

  /* CHANGE SERVICE */

  changeService: {
    border: "none",
    background: "transparent",
    color: "#7F00FF",
    display: "flex",
    alignItems: "center",
    gap: 7,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700,
    padding: "5px 0",
    marginBottom: 15,
  },

  /* CARD */

  card: {
    background: "#FFFFFF",
    borderRadius: 20,
    padding: 28,
    border: "1px solid #E5E7EB",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.07)",
  },

  /* FORM HEADER */

  formHeader: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginBottom: 25,
  },

  formIcon: {
    width: 55,
    height: 55,
    borderRadius: 15,
    background: "#F3E8FF",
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

  /* INPUT */

  inputContainer: {
    width: "100%",
    display: "flex",
    border: "1px solid #E2E8F0",
    borderRadius: 12,
    padding: "0 14px",
    marginBottom: 14,
    background: "#FAFAFA",
    boxSizing: "border-box",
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

  /* SUBMIT */

  submitButton: {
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
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer",
    marginTop: 8,
    transition:
      "transform 0.2s ease, box-shadow 0.2s ease",
  },
};