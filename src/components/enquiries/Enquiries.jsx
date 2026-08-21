import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiClipboard,
  FiUser,
  FiPhone,
  FiCreditCard,
  FiMapPin,
  FiChevronDown,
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
  {
    label: "Enquiries",
    value: "constructionOrders",
  },
];

const Enquiries = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [usersMap, setUsersMap] = useState({});
  const [orderType, setOrderType] = useState(
    "constructionOrders"
  );
  const [orders, setOrders] = useState([]);
  const [dropdownOpen, setDropdownOpen] =
    useState(false);

  /* =====================================================
     FETCH ORDERS
  ===================================================== */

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
        .filter(
          (item) => item.userId === uid
        );

      setOrders(list);
    } catch (error) {
      console.error(
        "Fetch orders error:",
        error
      );

      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     FETCH USERS
  ===================================================== */

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(
        collection(db, "users")
      );

      const map = {};

      snapshot.forEach((doc) => {
        const data = doc.data();

        map[doc.id] = {
          name:
            data.fullName ||
            data.name ||
            "Customer",

          phone:
            data.phone ||
            data.mobileNumber ||
            "",
        };
      });

      setUsersMap(map);
    } catch (error) {
      console.error(
        "User fetch error:",
        error
      );
    }
  };

  /* =====================================================
     LOAD DATA
  ===================================================== */

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchData(orderType);
  }, [orderType]);

  /* =====================================================
     DATE FORMAT
  ===================================================== */

  const formatDate = (createdAt) => {
    if (!createdAt) {
      return "Date unavailable";
    }

    try {
      if (
        typeof createdAt.toDate ===
        "function"
      ) {
        return createdAt
          .toDate()
          .toLocaleString();
      }

      return new Date(
        createdAt
      ).toLocaleString();
    } catch {
      return "Date unavailable";
    }
  };

  /* =====================================================
     STATUS BADGE
  ===================================================== */

  const StatusBadge = ({
    status,
  }) => {
    const currentStatus =
      status || "pending";

    const isCompleted =
      currentStatus.toLowerCase() ===
      "completed";

    return (
      <span
        style={{
          ...styles.badge,
          backgroundColor:
            isCompleted
              ? "#4CAF50"
              : "#FF9800",
        }}
      >
        {currentStatus}
      </span>
    );
  };

  /* =====================================================
     EMPTY STATE
  ===================================================== */

  const EmptyState = () => (
    <div style={styles.empty}>
      <div style={styles.emptyIcon}>
        <FiClipboard
          size={50}
          color="#CBD5E1"
        />
      </div>

      <h3 style={styles.emptyTitle}>
        No Enquiries Yet
      </h3>

      <p style={styles.emptyText}>
        Your enquiries will appear here.
      </p>
    </div>
  );

  /* =====================================================
     ORDER CARD
  ===================================================== */

  const renderOrder = (item) => {
    return (
      <div
        key={item.id}
        style={styles.card}
        onClick={() =>
          navigate("/OrderDetails", {
            state: {
              order: item,
            },
          })
        }
      >
        {/* LEFT STRIP */}

        <div style={styles.leftStrip} />

        {/* CONTENT */}

        <div style={styles.cardContent}>

          {/* HEADER */}

          <div style={styles.cardHeader}>
            <span style={styles.id}>
              Enquiry #
              {item.id.slice(0, 8)}
            </span>

            <StatusBadge
              status={item.status}
            />
          </div>

          {/* CUSTOMER */}

          <div style={styles.infoRow}>
            <FiUser
              size={17}
              color="#64748B"
            />

            <span>
              {item.address?.fullName ||
                "Customer"}
            </span>
          </div>

          {/* PHONE */}

          <div style={styles.infoRow}>
            <FiPhone
              size={17}
              color="#64748B"
            />

            <span>
              {item.address
                ?.mobileNumber ||
                "No Phone"}
            </span>
          </div>

          {/* AMOUNT */}

          <div style={styles.amount}>
            ₹ {item.total || 0}
          </div>

          {/* PAYMENT */}

          <div style={styles.infoRow}>
            <FiCreditCard
              size={17}
              color="#64748B"
            />

            <span>
              Payment:{" "}
              {item.paymentMethod ||
                "Not specified"}
            </span>
          </div>

          {/* ADDRESS */}

          <div style={styles.infoRow}>
            <FiMapPin
              size={17}
              color="#64748B"
            />

            <span>
              {item.address?.address ||
                "Address unavailable"}

              {item.address?.city
                ? `, ${item.address.city}`
                : ""}
            </span>
          </div>

          {/* DATE */}

          <div style={styles.date}>
            {formatDate(
              item.createdAt
            )}
          </div>

        </div>
      </div>
    );
  };

  /* =====================================================
     DELIVERY CARD
  ===================================================== */

  const renderDelivery = (item) => {
    const customer =
      usersMap[item.userId];

    return (
      <div
        key={item.id}
        style={styles.card}
      >
        <div style={styles.leftStrip} />

        <div style={styles.cardContent}>

          <div style={styles.cardHeader}>
            <span style={styles.id}>
              Delivery #
              {item.id.slice(0, 8)}
            </span>

            <StatusBadge
              status={item.status}
            />
          </div>

          <div style={styles.infoRow}>
            <FiUser size={17} />

            <span>
              {customer?.name ||
                "Customer"}
            </span>
          </div>

          <div style={styles.infoRow}>
            <FiPhone size={17} />

            <span>
              {customer?.phone ||
                "No Phone"}
            </span>
          </div>

          <div style={styles.amount}>
            ₹ {item.fare || 0}
          </div>

          <div style={styles.infoRow}>
            <FiCreditCard size={17} />

            <span>
              Payment:{" "}
              {item.paymentMethod ||
                "Not specified"}
            </span>
          </div>

          <div style={styles.infoRow}>
            <FiMapPin size={17} />

            <span>
              Pickup:{" "}
              {item.pickupName}
            </span>
          </div>

          <div style={styles.infoRow}>
            <FiMapPin size={17} />

            <span>
              Drop:{" "}
              {item.destinationName}
            </span>
          </div>

          <div style={styles.infoRow}>
            {item.distance} km •{" "}
            {item.duration}
          </div>

          <div style={styles.date}>
            {formatDate(
              item.createdAt
            )}
          </div>

        </div>
      </div>
    );
  };

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div style={styles.container}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>
            My Orders
          </h1>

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

        {/* ORDER TYPE DROPDOWN */}

        <div style={styles.dropdownWrapper}>

          <button
            type="button"
            style={styles.dropdown}
            onClick={() =>
              setDropdownOpen(
                !dropdownOpen
              )
            }
          >
            <span>
              {
                orderTypeData.find(
                  (item) =>
                    item.value ===
                    orderType
                )?.label
              }
            </span>

            <FiChevronDown
              size={20}
              style={{
                transform:
                  dropdownOpen
                    ? "rotate(180deg)"
                    : "rotate(0deg)",
                transition:
                  "0.2s ease",
              }}
            />
          </button>

          {dropdownOpen && (
            <div
              style={
                styles.dropdownMenu
              }
            >
              {orderTypeData.map(
                (item) => (
                  <button
                    type="button"
                    key={
                      item.value
                    }
                    style={{
                      ...styles.dropdownItem,
                      ...(orderType ===
                      item.value
                        ? styles.dropdownActive
                        : {}),
                    }}
                    onClick={() => {
                      setOrderType(
                        item.value
                      );

                      setDropdownOpen(
                        false
                      );
                    }}
                  >
                    {item.label}
                  </button>
                )
              )}
            </div>
          )}

        </div>

        {/* LOADING */}

        {loading ? (
          <div
            style={
              styles.loaderContainer
            }
          >
            <div style={styles.loader} />

            <p style={styles.loadingText}>
              Loading enquiries...
            </p>
          </div>
        ) : orders.length > 0 ? (

          /* ORDERS */

          <div style={styles.orderList}>
            {orders.map((item) =>
              orderType ===
              "boxDelivery"
                ? renderDelivery(item)
                : renderOrder(item)
            )}
          </div>

        ) : (

          /* EMPTY */

          <EmptyState />

        )}

      </div>
    </div>
  );
};

export default Enquiries;

/* =====================================================
   STYLES
===================================================== */

const styles = {
  container: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #F5F7FB, #EEF2FF)",
  },

  header: {
    minHeight: 82,
    padding:
      "15px 30px",
    background: "#FFFFFF",
    borderBottom:
      "1px solid #E5E7EB",
    display: "flex",
    alignItems: "center",
    justifyContent:
      "space-between",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: 26,
    fontWeight: 800,
    color: "#111827",
  },

  headerSubtitle: {
    margin:
      "5px 0 0",
    fontSize: 14,
    color: "#64748B",
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    background:
      "linear-gradient(135deg, #007AFF, #5B86E5)",
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    width: "100%",
    maxWidth: 1000,
    margin: "0 auto",
    padding:
      "25px 20px 80px",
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
    padding:
      "0 15px",
    border:
      "1px solid #D1D5DB",
    borderRadius: 12,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent:
      "space-between",
    cursor: "pointer",
    fontSize: 15,
    color: "#1F2937",
    boxShadow:
      "0 3px 10px rgba(0,0,0,0.05)",
  },

  dropdownMenu: {
    position: "absolute",
    top: 58,
    left: 0,
    right: 0,
    background: "#FFFFFF",
    borderRadius: 12,
    border:
      "1px solid #E5E7EB",
    boxShadow:
      "0 10px 25px rgba(0,0,0,0.12)",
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
    boxShadow:
      "0 5px 18px rgba(0,0,0,0.07)",
    border:
      "1px solid #E5E7EB",
    cursor: "pointer",
  },

  leftStrip: {
    width: 5,
    flexShrink: 0,
    borderRadius: 5,
    background:
      "linear-gradient(180deg, #007AFF, #5B86E5)",
    marginRight: 15,
  },

  cardContent: {
    flex: 1,
    minWidth: 0,
  },

  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent:
      "space-between",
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
  },

  amount: {
    fontSize: 20,
    fontWeight: 800,
    color: "#111827",
    margin:
      "10px 0 4px",
  },

  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding:
      "5px 11px",
    borderRadius: 20,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 700,
    textTransform:
      "capitalize",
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
    margin:
      "18px 0 5px",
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
    border:
      "4px solid #E2E8F0",
    borderTop:
      "4px solid #007AFF",
    animation:
      "spin 0.8s linear infinite",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 14,
  },
};