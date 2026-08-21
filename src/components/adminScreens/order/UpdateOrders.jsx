import React, { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";

import {
  IoBasketOutline,
  IoCubeOutline,
  IoRestaurantOutline,
  IoHammerOutline,
  IoDocumentTextOutline,
  IoCall,
  IoLogoWhatsapp,
  IoNavigate,
  IoNavigateCircle,
  IoTrashOutline,
  IoSearchOutline,
  IoFolderOpenOutline,
} from "react-icons/io5";

import { useNavigate } from "react-router-dom";

import { db } from "../../firebase/firebaseConfig";
import Header from "../adminHeader/AdminHeader";
import colors from "../../theme/colors";

import "./UpdateOrders.css";


const getStatusColor = (status) => {
  switch (status) {
    case "Delivered":
      return "#38A169";

    case "Confirmed":
    case "Dispatched":
      return colors.PRIMARY_COLOR || "#007AFF";

    case "Cancelled":
      return "#E53E3E";

    case "Pending":
    default:
      return colors.ACCENT_COLOR || "#F59E0B";
  }
};


const statusData = [
  { label: "Pending", value: "Pending" },
  { label: "Confirmed", value: "Confirmed" },
  { label: "Clear", value: "Clear" },
  { label: "Cancelled", value: "Cancelled" },
];


const orderTypeData = [
  { label: "Construction Orders", value: "constructionOrders" },
];


const UpdateOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchUTR, setSearchUTR] = useState("");
  const [orderType, setOrderType] = useState("orders");
  const [usersMap, setUsersMap] = useState({});
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [statusUpdatingOrderId, setStatusUpdatingOrderId] =
    useState(null);


  /* ================= FETCH ORDERS ================= */

  useEffect(() => {
    setLoading(true);

    const collectionRef = collection(db, orderType);

    const q = query(
      collectionRef,
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setOrders(list);
        setFilteredOrders(list);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching orders:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [orderType]);


  /* ================= FETCH USERS ================= */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "users"),
      (snapshot) => {
        const map = {};

        snapshot.forEach((document) => {
          map[document.id] = document.data();
        });

        setUsersMap(map);
      }
    );

    return () => unsubscribe();
  }, []);


  /* ================= SEARCH ================= */

  const handleSearch = (text) => {
    setSearchUTR(text);

    if (text.trim() === "") {
      setFilteredOrders(orders);
      return;
    }

    const searchText = text.toLowerCase();

    const filtered = orders.filter((order) => {
      return (
        order.utrNumber
          ?.toLowerCase()
          .includes(searchText) ||
        order.userId
          ?.toLowerCase()
          .includes(searchText)
      );
    });

    setFilteredOrders(filtered);
  };


  /* ================= STATUS UPDATE ================= */

  const handleStatusChange = async (
    orderId,
    newStatus
  ) => {
    setStatusUpdatingOrderId(orderId);

    try {
      const orderRef = doc(
        db,
        orderType,
        orderId
      );

      await updateDoc(orderRef, {
        status: newStatus,
      });

      window.alert(
        `Order status updated to "${newStatus}"`
      );
    } catch (error) {
      console.error(
        "Error updating status:",
        error
      );

      window.alert(
        "Failed to update order status"
      );
    } finally {
      setStatusUpdatingOrderId(null);
    }
  };


  /* ================= DELETE ORDER ================= */

  const handleDelete = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (!confirmed) return;

    setDeletingOrderId(orderId);

    try {
      await deleteDoc(
        doc(db, orderType, orderId)
      );

      window.alert(
        "Order deleted successfully"
      );
    } catch (error) {
      console.error(
        "Error deleting order:",
        error
      );

      window.alert(
        "Failed to delete order"
      );
    } finally {
      setDeletingOrderId(null);
    }
  };


  /* ================= ORDER ICON ================= */

  const getOrderIcon = () => {
    switch (orderType) {
      case "orders":
        return <IoBasketOutline />;

      case "boxDelivery":
        return <IoCubeOutline />;

      case "chickenFishOrders":
        return <IoRestaurantOutline />;

      case "constructionOrders":
        return <IoHammerOutline />;

      case "foodOrders":
        return <IoRestaurantOutline />;

      default:
        return <IoDocumentTextOutline />;
    }
  };


  /* ================= CALL USER ================= */

  const callUser = (phone) => {
    if (!phone) return;

    window.location.href = `tel:${phone}`;
  };


  /* ================= WHATSAPP ================= */

  const whatsappUser = (phone) => {
    if (!phone) return;

    window.open(
      `https://wa.me/91${phone}`,
      "_blank"
    );
  };


  /* ================= GOOGLE MAP ================= */

  const goToPickup = (pickup) => {
    if (!pickup) return;

    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        pickup
      )}`;

    window.open(url, "_blank");
  };


  const goToDrop = (
    pickup,
    destination
  ) => {
    if (!pickup || !destination) return;

    const url =
      `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
        pickup
      )}&destination=${encodeURIComponent(
        destination
      )}`;

    window.open(url, "_blank");
  };


  /* ================= GET TITLE ================= */

  const getPageTitle = () => {
    switch (orderType) {
      case "orders":
        return "Manage Orders";

      case "boxDelivery":
        return "Manage Deliveries";

      case "chickenFishOrders":
        return "Manage Chicken/Fish Orders";

      case "constructionOrders":
        return "Manage Construction Orders";

      case "foodOrders":
        return "Manage Food Orders";

      default:
        return "Manage Orders";
    }
  };


  return (
    <div className="update-orders-page">

      <Header
        title={getPageTitle()}
      />


      {/* ================= CONTROLS ================= */}

      <div className="controls-area">
        <div className="controls-container">

          {/* ORDER TYPE */}

          <div className="select-group">

            <label>
              Viewing:
            </label>

            <select
              value={orderType}
              onChange={(e) => {
                setOrderType(
                  e.target.value
                );
              }}
            >
              {orderTypeData.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>

          </div>


          {/* SEARCH */}

          <div className="search-container">

            <IoSearchOutline size={20} />

            <input
              type="text"
              placeholder="Search by UTR or User ID..."
              value={searchUTR}
              onChange={(e) =>
                handleSearch(
                  e.target.value
                )
              }
            />

          </div>

        </div>
      </div>


      {/* ================= CONTENT ================= */}

      {loading ? (

        <div className="loading">
          Loading orders...
        </div>

      ) : filteredOrders.length === 0 ? (

        <div className="empty-orders">

          <IoFolderOpenOutline
            size={60}
          />

          <p>
            No {orderType} found.
          </p>

        </div>

      ) : (

        <div className="orders-list">

          {filteredOrders.map((item) => {

            const userName =
              item.address?.fullName ||
              usersMap[item.userId]?.name ||
              usersMap[item.userId]?.fullName ||
              "Customer";


            const userPhone =
              item.address?.phone ||
              item.address?.mobileNumber ||
              usersMap[item.userId]?.phone ||
              usersMap[item.userId]
                ?.mobileNumber ||
              null;


            return (

              <div
                className="order-card"
                key={item.id}
                onClick={() => {
                  if (
                    orderType !==
                    "boxDelivery"
                  ) {
                    navigate(
                      "/admin-order-details",
                      {
                        state: {
                          order: item,
                          orderType:
                            orderType,
                        },
                      }
                    );
                  }
                }}
              >

                {/* HEADER */}

                <div className="card-header">

                  <div className="order-info">

                    <div className="order-avatar">
                      {getOrderIcon()}
                    </div>


                    <div>

                      <h3>
                        #
                        {item.id
                          .substring(0, 8)
                          .toUpperCase()}
                      </h3>

                      <span>

                        {orderType === "orders"
                          ? "Product Order"
                          : orderType ===
                            "boxDelivery"
                          ? "Box Delivery"
                          : orderType ===
                            "chickenFishOrders"
                          ? "Chicken/Fish Order"
                          : orderType ===
                            "constructionOrders"
                          ? "Construction Order"
                          : orderType ===
                            "foodOrders"
                          ? "Food Order"
                          : "Order"}

                      </span>

                    </div>

                  </div>


                  <span
                    className="status-badge"
                    style={{
                      backgroundColor:
                        getStatusColor(
                          item.status
                        ),
                    }}
                  >
                    {item.status}
                  </span>

                </div>


                {/* USER */}

                <div className="user-card">

                  <div>

                    <h4>
                      {userName}
                    </h4>

                    <p>
                      {userPhone ||
                        "No phone"}
                    </p>

                  </div>


                  {userPhone && (

                    <div className="user-actions">

                      <button
                        className="call-btn"
                        onClick={(e) => {
                          e.stopPropagation();

                          callUser(
                            userPhone
                          );
                        }}
                      >
                        <IoCall />
                      </button>


                      <button
                        className="whatsapp-btn"
                        onClick={(e) => {
                          e.stopPropagation();

                          whatsappUser(
                            userPhone
                          );
                        }}
                      >
                        <IoLogoWhatsapp />
                      </button>

                    </div>

                  )}

                </div>


                {/* PRICE */}

                <div className="price-row">

                  <span>
                    Total Value
                  </span>

                  <strong>
                    ₹
                    {item.total ||
                      item.fare ||
                      "N/A"}
                  </strong>

                </div>


                {/* BOX DELIVERY LOCATION */}

                {orderType ===
                  "boxDelivery" && (

                  <div className="route-box">

                    <div className="route-item">

                      <div>

                        <strong>
                          📍 Pickup Location
                        </strong>

                        <p>
                          {item.pickup ||
                            "No pickup location"}
                        </p>

                      </div>


                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          goToPickup(
                            item.pickup
                          );
                        }}
                      >
                        <IoNavigate />
                      </button>

                    </div>


                    <div className="route-item">

                      <div>

                        <strong>
                          🏁 Drop Location
                        </strong>

                        <p>
                          {item.destination ||
                            "No destination"}
                        </p>

                      </div>


                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          goToDrop(
                            item.pickup,
                            item.destination
                          );
                        }}
                      >
                        <IoNavigateCircle />
                      </button>

                    </div>

                  </div>

                )}


                {/* DATE */}

                <p className="date-text">

                  🕒{" "}

                  {item.createdAt
                    ?.toDate?.()
                    .toLocaleString() ||
                    "No date"}

                </p>


                {/* ACTION FOOTER */}

                <div
                  className="card-footer"
                  onClick={(e) =>
                    e.stopPropagation()
                  }
                >

                  <select
                    className="status-select"
                    value={
                      item.status ||
                      "Pending"
                    }
                    disabled={
                      statusUpdatingOrderId ===
                      item.id
                    }
                    onChange={(e) =>
                      handleStatusChange(
                        item.id,
                        e.target.value
                      )
                    }
                  >

                    {statusData.map(
                      (status) => (

                        <option
                          key={status.value}
                          value={status.value}
                        >
                          {status.label}
                        </option>

                      )
                    )}

                  </select>


                  <button
                    className="delete-btn"
                    disabled={
                      deletingOrderId ===
                      item.id
                    }
                    onClick={() =>
                      handleDelete(
                        item.id
                      )
                    }
                  >

                    {deletingOrderId ===
                    item.id
                      ? "Deleting..."
                      : <IoTrashOutline />}

                  </button>

                </div>

              </div>

            );
          })}

        </div>

      )}

    </div>
  );
};


export default UpdateOrders;