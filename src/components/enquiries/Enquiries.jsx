import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiClipboard,
  FiUser,
  FiPhone,
  FiCreditCard,
  FiMapPin,
  FiChevronDown,
  FiTool,
  FiShield,
} from "react-icons/fi";

import { db } from "../firebase/firebaseConfig";
import {
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";

import { getUserId } from "../utils/authUtils";

const orderTypeData = [
  { label: "Construction Orders", value: "constructionOrders" },
  { label: "Civic Assist", value: "civicBookings" },
  { label: "ManPower Bookings", value: "manpowerBookings" },
  { label: "Service Bookings", value: "serviceBookings" },
];

const Enquiries = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [usersMap, setUsersMap] = useState({});
  const [orderType, setOrderType] = useState("constructionOrders");
  const [orders, setOrders] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // ================= SAFE VALUE =================

  const safeText = (value, fallback = "") => {
    if (value === null || value === undefined) return fallback;

    if (typeof value === "string" || typeof value === "number") {
      return String(value);
    }

    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    if (value?.toDate instanceof Function) {
      return value.toDate().toLocaleString();
    }

    if (typeof value === "object") {
      try {
        return JSON.stringify(value);
      } catch {
        return fallback;
      }
    }

    return String(value);
  };

  // ================= DATE =================

  const formatDate = (createdAt) => {
    if (!createdAt) return "Processing...";

    try {
      if (createdAt?.toDate instanceof Function) {
        return createdAt.toDate().toLocaleString();
      }

      if (createdAt instanceof Date) {
        return createdAt.toLocaleString();
      }

      return safeText(createdAt, "Processing...");
    } catch (error) {
      console.log("Date formatting error:", error);
      return "Processing...";
    }
  };

  // ================= ADDRESS =================

  const formatAddress = (address) => {
    if (!address) return "No Address";

    if (typeof address === "string") {
      return address;
    }

    if (typeof address === "object") {
      const parts = [
        address.address,
        address.city,
        address.state,
        address.pinCode,
        address.pincode,
        address.zipCode,
      ]
        .map((value) => {
          if (
            value !== null &&
            value !== undefined &&
            typeof value !== "object"
          ) {
            return String(value);
          }
          return "";
        })
        .filter(Boolean);

      return parts.length > 0 ? parts.join(", ") : "No Address";
    }

    return safeText(address, "No Address");
  };

  // ================= FETCH DATA =================

  const fetchData = async (collectionName) => {
    try {
      setLoading(true);

      const uid = await getUserId();

      if (!uid) {
        setOrders([]);
        return;
      }

      const q = query(
        collection(db, collectionName),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      const list = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((item) => item.userId === uid);

      setOrders(list);
    } catch (error) {
      console.error(`Error fetching ${collectionName}:`, error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // ================= FETCH USERS =================

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, "users"));
      const map = {};

      snapshot.forEach((doc) => {
        const data = doc.data();

        map[doc.id] = {
          name: safeText(data.fullName || data.name, "Customer"),
          phone: safeText(
            data.phone || data.mobileNumber,
            "No Phone"
          ),
        };
      });

      setUsersMap(map);
    } catch (error) {
      console.error("User fetch error:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchData(orderType);
  }, [orderType]);

  // ================= STATUS =================

  const StatusBadge = ({ status }) => {
    const currentStatus = safeText(status, "pending");

    return (
      <span
        style={{
          ...styles.badge,
          backgroundColor:
            currentStatus.toLowerCase() === "completed"
              ? "#4CAF50"
              : "#FF9800",
        }}
      >
        {currentStatus}
      </span>
    );
  };

  // ================= EMPTY =================

  const EmptyState = () => {
    const label =
      orderTypeData.find((x) => x.value === orderType)?.label ||
      "orders";

    return (
      <div style={styles.empty}>
        <div style={styles.emptyIcon}>
          <FiClipboard size={50} color="#CBD5E1" />
        </div>

        <h3 style={styles.emptyTitle}>
          No {label} Yet
        </h3>

        <p style={styles.emptyText}>
          Your {label.toLowerCase()} will appear here.
        </p>
      </div>
    );
  };

  // ================= CARD WRAPPER =================

  const CardWrapper = ({ children, clickable = false }) => (
    <div
      style={{
        ...styles.card,
        ...(clickable ? styles.clickableCard : {}),
      }}
    >
      <div style={styles.leftStrip} />
      <div style={styles.cardContent}>{children}</div>
    </div>
  );

  // ================= CONSTRUCTION / ENQUIRY =================

  const renderConstruction = (item) => {
    return (
      <CardWrapper key={item.id} clickable>
        <div style={styles.cardClickOverlay}>
          <div style={styles.cardHeader}>
            <span style={styles.id}>
              Enquiry #{item.id?.slice(0, 8)}
            </span>

            <StatusBadge status={item.status} />
          </div>

          <div style={styles.infoRow}>
            <FiUser size={17} color="#64748B" />
            <span>{safeText(item.address?.fullName, "Customer")}</span>
          </div>

          <div style={styles.infoRow}>
            <FiPhone size={17} color="#64748B" />
            <span>
              {safeText(item.address?.mobileNumber, "No Phone")}
            </span>
          </div>

          <div style={styles.amount}>
            ₹ {safeText(item.total, "0")}
          </div>

          <div style={styles.infoRow}>
            <FiCreditCard size={17} color="#64748B" />
            <span>
              Payment:{" "}
              {safeText(item.paymentMethod, "Not specified")}
            </span>
          </div>

          <div style={styles.infoRow}>
            <FiMapPin size={17} color="#64748B" />
            <span>{formatAddress(item.address)}</span>
          </div>

          <div style={styles.date}>
            {formatDate(item.createdAt)}
          </div>
        </div>
      </CardWrapper>
    );
  };

  // ================= MANPOWER =================

  const renderManpower = (item) => {
    return (
      <CardWrapper key={item.id}>
        <div style={styles.cardHeader}>
          <span style={styles.id}>
            ManPower Booking #{item.id?.slice(0, 8)}
          </span>

          <StatusBadge status={item.status} />
        </div>

        <div style={styles.infoRow}>
          <FiUser size={17} color="#64748B" />
          <span>{safeText(item.name, "Customer")}</span>
        </div>

        <div style={styles.infoRow}>
          <FiPhone size={17} color="#64748B" />
          <span>{safeText(item.phoneNumber, "No Phone")}</span>
        </div>

        <div style={styles.infoRow}>
          <FiTool size={17} color="#64748B" />
          <span>
            Service: {safeText(item.manPowerType, "ManPower")}
          </span>
        </div>

        <div style={styles.infoRow}>
          <FiMapPin size={17} color="#64748B" />
          <span>{formatAddress(item.address)}</span>
        </div>

        <div style={styles.description}>
          📝 {safeText(item.description, "No Description")}
        </div>

        <div style={styles.date}>
          {formatDate(item.createdAt)}
        </div>
      </CardWrapper>
    );
  };

  // ================= SERVICE BOOKINGS =================

  const renderService = (item) => {
    return (
      <CardWrapper key={item.id}>
        <div style={styles.cardHeader}>
          <span style={styles.id}>
            Service Booking #{item.id?.slice(0, 8)}
          </span>

          <StatusBadge status={item.status} />
        </div>

        <div style={styles.infoRow}>
          <FiUser size={17} color="#64748B" />
          <span>{safeText(item.name, "Customer")}</span>
        </div>

        <div style={styles.infoRow}>
          <FiPhone size={17} color="#64748B" />
          <span>{safeText(item.phoneNumber, "No Phone")}</span>
        </div>

        <div style={styles.infoRow}>
          <FiTool size={17} color="#64748B" />
          <span>
            Service: {safeText(item.serviceType, "Service")}
          </span>
        </div>

        <div style={styles.infoRow}>
          <FiMapPin size={17} color="#64748B" />
          <span>{formatAddress(item.address)}</span>
        </div>

        <div style={styles.description}>
          📝 {safeText(item.description, "No Description")}
        </div>

        <div style={styles.date}>
          {formatDate(item.createdAt)}
        </div>
      </CardWrapper>
    );
  };

  // ================= CIVIC ASSIST =================

  const renderCivic = (item) => {
    return (
      <CardWrapper key={item.id} clickable>
        <div style={styles.cardClickOverlay}>
          <div style={styles.cardHeader}>
            <span style={styles.id}>
              Civic Assist #{item.id?.slice(0, 8)}
            </span>

            <StatusBadge status={item.status} />
          </div>

          <div style={styles.infoRow}>
            <FiUser size={17} color="#64748B" />
            <span>{safeText(item.name, "Customer")}</span>
          </div>

          <div style={styles.infoRow}>
            <FiPhone size={17} color="#64748B" />
            <span>
              {safeText(
                item.phoneNumber || item.mobileNumber,
                "No Phone"
              )}
            </span>
          </div>

          <div style={styles.infoRow}>
            <FiShield size={17} color="#64748B" />
            <span>
              Service: {safeText(item.civicType, "Civic Assist")}
            </span>
          </div>

          {item.city && (
            <div style={styles.infoRow}>
              <span style={styles.cityIcon}>🏙️</span>
              <span>City: {safeText(item.city)}</span>
            </div>
          )}

          <div style={styles.infoRow}>
            <FiMapPin size={17} color="#64748B" />
            <span>{formatAddress(item.address)}</span>
          </div>

          <div style={styles.description}>
            📝 {safeText(item.description, "No Description")}
          </div>

          <div style={styles.date}>
            {formatDate(item.createdAt)}
          </div>
        </div>
      </CardWrapper>
    );
  };

  // ================= RENDER ORDER =================

  const renderOrder = (item) => {
    if (orderType === "civicBookings") {
      return renderCivic(item);
    }

    if (orderType === "manpowerBookings") {
      return renderManpower(item);
    }

    if (orderType === "serviceBookings") {
      return renderService(item);
    }

    return renderConstruction(item);
  };

  // ================= UI =================

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>My Orders</h1>

          <p style={styles.headerSubtitle}>
            View your enquiries and orders
          </p>
        </div>

        <div style={styles.headerIcon}>
          <FiClipboard size={25} />
        </div>
      </div>

      {/* CONTENT */}
      <div style={styles.content}>
        {/* DROPDOWN */}
        <div style={styles.dropdownWrapper}>
          <button
            type="button"
            style={styles.dropdown}
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            <span>
              {
                orderTypeData.find(
                  (item) => item.value === orderType
                )?.label
              }
            </span>

            <FiChevronDown
              size={20}
              style={{
                transform: dropdownOpen
                  ? "rotate(180deg)"
                  : "rotate(0deg)",
                transition: "0.2s ease",
              }}
            />
          </button>

          {dropdownOpen && (
            <div style={styles.dropdownMenu}>
              {orderTypeData.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  style={{
                    ...styles.dropdownItem,
                    ...(orderType === item.value
                      ? styles.dropdownActive
                      : {}),
                  }}
                  onClick={() => {
                    setOrderType(item.value);
                    setDropdownOpen(false);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* LOADING */}
        {loading ? (
          <div style={styles.loaderContainer}>
            <div style={styles.loader} />
            <p style={styles.loadingText}>
              Loading {orderTypeData
                .find((x) => x.value === orderType)
                ?.label?.toLowerCase() || "orders"}
              ...
            </p>
          </div>
        ) : orders.length > 0 ? (
          <div style={styles.orderList}>
            {orders.map((item) => renderOrder(item))}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>

      {/* RESPONSIVE CSS */}
      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 768px) {
          .enquiries-content {
            padding: 18px 14px 60px;
          }
        }
      `}</style>
    </div>
  );
};

export default Enquiries;

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #F5F7FB, #EEF2FF)",
  },

  header: {
    minHeight: 82,
    padding: "15px 30px",
    background: "#FFFFFF",
    borderBottom: "1px solid #E5E7EB",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: 26,
    fontWeight: 800,
    color: "#111827",
  },

  headerSubtitle: {
    margin: "5px 0 0",
    fontSize: 14,
    color: "#64748B",
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    background: "linear-gradient(135deg, #007AFF, #5B86E5)",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    width: "100%",
    maxWidth: 1000,
    margin: "0 auto",
    padding: "25px 20px 80px",
    boxSizing: "border-box",
  },

  dropdownWrapper: {
    position: "relative",
    width: "100%",
    marginBottom: 20,
  },

  dropdown: {
    width: "100%",
    height: 52,
    padding: "0 15px",
    border: "1px solid #D1D5DB",
    borderRadius: 12,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    cursor: "pointer",
    fontSize: 15,
    color: "#1F2937",
    boxShadow: "0 3px 10px rgba(0,0,0,0.05)",
  },

  dropdownMenu: {
    position: "absolute",
    top: 58,
    left: 0,
    right: 0,
    background: "#FFFFFF",
    borderRadius: 12,
    border: "1px solid #E5E7EB",
    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
    zIndex: 100,
    overflow: "hidden",
  },

  dropdownItem: {
    width: "100%",
    padding: 14,
    border: "none",
    background: "#FFFFFF",
    textAlign: "left",
    cursor: "pointer",
    fontSize: 15,
    color: "#374151",
  },

  dropdownActive: {
    background: "#EFF6FF",
    color: "#007AFF",
    fontWeight: 700,
  },

  orderList: {
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },

  card: {
    display: "flex",
    background: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    boxSizing: "border-box",
    boxShadow: "0 5px 18px rgba(0,0,0,0.07)",
    border: "1px solid #E5E7EB",
    width: "100%",
  },

  clickableCard: {
    cursor: "pointer",
  },

  cardClickOverlay: {
    flex: 1,
    minWidth: 0,
  },

  leftStrip: {
    width: 5,
    flexShrink: 0,
    borderRadius: 5,
    background: "linear-gradient(180deg, #007AFF, #5B86E5)",
    marginRight: 15,
  },

  cardContent: {
    flex: 1,
    minWidth: 0,
  },

  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 8,
  },

  id: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: 600,
  },

  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    color: "#475569",
    marginTop: 7,
    wordBreak: "break-word",
  },

  description: {
    fontSize: 14,
    color: "#475569",
    marginTop: 9,
    lineHeight: 1.5,
    wordBreak: "break-word",
  },

  cityIcon: {
    fontSize: 16,
  },

  amount: {
    fontSize: 20,
    fontWeight: 800,
    color: "#111827",
    margin: "10px 0 4px",
  },

  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 11px",
    borderRadius: 20,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 700,
    textTransform: "capitalize",
    whiteSpace: "nowrap",
  },

  date: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 10,
  },

  empty: {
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
    margin: "18px 0 5px",
    fontSize: 20,
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94A3B8",
    fontSize: 14,
  },

  loaderContainer: {
    minHeight: 350,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  loader: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "4px solid #E2E8F0",
    borderTop: "4px solid #007AFF",
    animation: "spin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 14,
  },
};
