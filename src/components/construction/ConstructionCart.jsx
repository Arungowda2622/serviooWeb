import React, {
  useEffect,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiShoppingCart,
  FiMinus,
  FiPlus,
  FiTrash2,
  FiArrowLeft,
} from "react-icons/fi";

const CART_STORAGE_KEY = "@cs_cart";

const ConstructionCart = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    orderType,
    fallbackCart = [],
  } = location.state || {};

  const [cartItems, setCartItems] = useState(
    fallbackCart
  );

  /* ==========================================
     LOAD CART FROM LOCALSTORAGE
  ========================================== */

  const loadCartFromStorage = () => {
    try {
      const saved =
        localStorage.getItem(
          CART_STORAGE_KEY
        );

      console.log(
        "=== LOADING CART ==="
      );
      console.log(
        "localStorage value:",
        saved
      );
      console.log(
        "localStorage keys:",
        Object.keys(localStorage)
      );

      if (saved) {
        const parsed = JSON.parse(saved);

        console.log(
          "Parsed cart items count:",
          parsed.length
        );
        console.log(
          "Parsed cart items:",
          parsed
        );

        const mappedItems = parsed.map(
          (item) => ({
            ...item,
            quantity:
              item.quantity || 1,
          })
        );

        console.log(
          "Setting cart items:",
          mappedItems
        );

        setCartItems(mappedItems);
      } else {
        console.log(
          "No cart data in localStorage"
        );
        // Check if fallbackCart has items
        if (fallbackCart.length > 0) {
          console.log(
            "Using fallback cart:",
            fallbackCart
          );
          setCartItems(fallbackCart);
          // Also save to localStorage for next time
          localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(
              fallbackCart
            )
          );
        } else {
          console.log(
            "No cart data anywhere - EMPTY"
          );
          setCartItems([]);
        }
      }
    } catch (error) {
      console.error(
        "Load cart error:",
        error
      );
      if (fallbackCart.length > 0) {
        setCartItems(fallbackCart);
      } else {
        setCartItems([]);
      }
    }
  };

  /* ==========================================
     LISTEN FOR STORAGE CHANGES (OTHER TABS/COMPONENTS)
  ========================================== */

  useEffect(() => {
    // Load initial cart
    loadCartFromStorage();

    // Force reload after a short delay to ensure data is available
    const loadTimer = setTimeout(() => {
      console.log("Force reloading cart after delay");
      loadCartFromStorage();
    }, 300);

    // Listen for storage changes from other components/tabs
    const handleStorageChange = (e) => {
      if (e.key === CART_STORAGE_KEY) {
        console.log(
          "Storage changed from another tab/component"
        );
        loadCartFromStorage();
      }
    };

    // This event fires when localStorage changes in OTHER tabs
    window.addEventListener(
      "storage",
      handleStorageChange
    );

    // Also check localStorage periodically
    const checkInterval = setInterval(
      () => {
        loadCartFromStorage();
      },
      500 // Check every 500ms
    );

    return () => {
      clearTimeout(loadTimer);
      window.removeEventListener(
        "storage",
        handleStorageChange
      );
      clearInterval(checkInterval);
    };
  }, []);

  /* ==========================================
     LOAD CART ON MOUNT & FOCUS
  ========================================== */

  useEffect(() => {
    // Load when component mounts
    loadCartFromStorage();

    // Reload when window comes into focus
    const handleFocus = () => {
      loadCartFromStorage();
    };

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, []);

  /* ==========================================
     RELOAD CART WHEN PAGE BECOMES VISIBLE
  ========================================== */

  useEffect(() => {
    const handleVisibilityChange =
      () => {
        if (
          !document.hidden
        ) {
          console.log(
            "Page became visible, reloading cart"
          );
          loadCartFromStorage();
        }
      };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  /* ==========================================
     SAVE CART
  ========================================== */

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error(
        "Save cart error:",
        error
      );
    }
  }, [cartItems]);

  /* ==========================================
     INCREASE
  ========================================== */

  const handleIncrease = (id) => {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  /* ==========================================
     DECREASE
  ========================================== */

  const handleDecrease = (id) => {
    setCartItems((items) =>
      items
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) => item.quantity > 0
        )
    );
  };

  /* ==========================================
     REMOVE
  ========================================== */

  const handleRemove = (id) => {
    setCartItems((items) =>
      items.filter(
        (item) => item.id !== id
      )
    );
  };

  /* ==========================================
     TOTAL
  ========================================== */

  const total = cartItems.reduce(
    (sum, item) =>
      sum +
      Number(item.price || 0) *
        item.quantity,
    0
  );

  /* ==========================================
     CHECKOUT
  ========================================== */

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      window.alert("Cart is empty");
      return;
    }

    // Store order details for payment page
    const orderData = {
      total,
      cartItems,
      orderType:
        orderType ||
        "constructionOrders",
      timestamp: new Date().toISOString(),
    };

    // Save to sessionStorage temporarily
    sessionStorage.setItem(
      "@pending_order",
      JSON.stringify(orderData)
    );

    // Navigate to payment - DO NOT clear cart yet
    navigate("/PaymentSelection", {
      state: orderData,
    });
  };

  /* ==========================================
     CLEAR CART (called from PaymentSelection after booking confirmation)
  ========================================== */

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem(
      CART_STORAGE_KEY
    );
  };

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>
        <button
          type="button"
          style={styles.backButton}
          onClick={() =>
            navigate("/ConstructionMaterials")
          }
        >
          <FiArrowLeft size={20} />
        </button>

        <div>
          <h1 style={styles.headerTitle}>
            Construction Cart
          </h1>

          <p style={styles.headerSubtitle}>
            Review your selected materials
          </p>
        </div>

        <button
          type="button"
          style={styles.refreshButton}
          onClick={loadCartFromStorage}
          title="Refresh cart"
        >
          🔄
        </button>
      </div>

      {/* EMPTY */}

      {cartItems.length === 0 ? (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>
            <FiShoppingCart
              size={55}
              color="#94A3B8"
            />
          </div>

          <h2 style={styles.emptyTitle}>
            Your cart is empty
          </h2>

          <p style={styles.emptyText}>
            Add construction materials
            to your cart to continue.
          </p>

          <button
            type="button"
            style={styles.shopButton}
            onClick={() =>
              navigate("/ConstructionMaterials")
            }
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div style={styles.content}>

          {/* CART ITEMS */}

          <div style={styles.itemsContainer}>
            {cartItems.map((item) => (
              <div
                key={item.id}
                style={styles.card}
              >

                {/* IMAGE */}

                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    style={styles.image}
                  />
                ) : (
                  <div style={styles.noImage}>
                    No Image
                  </div>
                )}

                {/* DETAILS */}

                <div style={styles.details}>

                  <h3 style={styles.name}>
                    {item.name}
                  </h3>

                  <p style={styles.price}>
                    ₹{item.price} ×{" "}
                    {item.quantity}
                  </p>

                  <p style={styles.itemTotal}>
                    ₹
                    {Number(item.price || 0) *
                      item.quantity}
                  </p>

                  {/* QUANTITY */}

                  <div style={styles.qtyRow}>

                    <button
                      type="button"
                      style={styles.qtyButton}
                      onClick={() =>
                        handleDecrease(
                          item.id
                        )
                      }
                    >
                      <FiMinus size={16} />
                    </button>

                    <span
                      style={styles.quantity}
                    >
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      style={styles.qtyButton}
                      onClick={() =>
                        handleIncrease(
                          item.id
                        )
                      }
                    >
                      <FiPlus size={16} />
                    </button>

                  </div>
                </div>

                {/* DELETE */}

                <button
                  type="button"
                  style={styles.deleteButton}
                  onClick={() =>
                    handleRemove(item.id)
                  }
                >
                  <FiTrash2
                    size={21}
                  />
                </button>

              </div>
            ))}
          </div>

          {/* FOOTER */}

          <div style={styles.footer}>

            <div>
              <p style={styles.totalLabel}>
                Total Amount
              </p>

              <p style={styles.total}>
                ₹{total}
              </p>
            </div>

            <button
              type="button"
              style={styles.checkoutButton}
              onClick={handleCheckout}
            >
              Checkout
            </button>

          </div>

        </div>
      )}
    </div>
  );
};

export default ConstructionCart;

/* =====================================================
   STYLES
===================================================== */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F5F7FB",
  },

  header: {
    height: 76,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "0 25px",
    borderBottom:
      "1px solid #E5E7EB",
  },

  backButton: {
    width: 42,
    height: 42,
    border: "none",
    borderRadius: 12,
    background: "#F1F5F9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  refreshButton: {
    width: 42,
    height: 42,
    border: "none",
    borderRadius: 12,
    background: "#F1F5F9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontSize: 18,
    marginLeft: "auto",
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

  content: {
    maxWidth: 900,
    width: "100%",
    margin: "0 auto",
    padding: "25px 20px 140px",
    boxSizing: "border-box",
  },

  itemsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },

  card: {
    background: "#FFFFFF",
    borderRadius: 15,
    padding: 14,
    display: "flex",
    alignItems: "center",
    gap: 15,
    border:
      "1px solid #E5E7EB",
    boxShadow:
      "0 4px 12px rgba(0,0,0,0.05)",
  },

  image: {
    width: 80,
    height: 80,
    objectFit: "cover",
    borderRadius: 10,
    flexShrink: 0,
  },

  noImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    background: "#F1F5F9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#94A3B8",
    fontSize: 11,
    flexShrink: 0,
  },

  details: {
    flex: 1,
  },

  name: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
  },

  price: {
    margin: "4px 0",
    fontSize: 13,
    color: "#64748B",
  },

  itemTotal: {
    margin: 0,
    fontSize: 16,
    fontWeight: 800,
    color: "#111827",
  },

  qtyRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },

  qtyButton: {
    width: 30,
    height: 30,
    border: "none",
    borderRadius: 7,
    background: "#FFD814",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  quantity: {
    minWidth: 20,
    textAlign: "center",
    fontWeight: 700,
  },

  deleteButton: {
    width: 40,
    height: 40,
    border: "none",
    background: "#FEF2F2",
    color: "#EF4444",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  footer: {
    position: "fixed",
    left: 0,
    right: 0,
    bottom: 0,
    background: "#FFFFFF",
    borderTop:
      "1px solid #E5E7EB",
    padding: "15px max(20px, calc((100vw - 900px) / 2))",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    boxShadow:
      "0 -5px 20px rgba(0,0,0,0.08)",
    boxSizing: "border-box",
  },

  totalLabel: {
    margin: 0,
    fontSize: 12,
    color: "#64748B",
  },

  total: {
    margin: "2px 0 0",
    fontSize: 23,
    fontWeight: 900,
    color: "#111827",
  },

  checkoutButton: {
    minWidth: 150,
    height: 48,
    border: "none",
    borderRadius: 12,
    background: "#FFD814",
    color: "#111827",
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer",
  },

  empty: {
    minHeight: 500,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    padding: 20,
  },

  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: "50%",
    background: "#E2E8F0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    margin: "20px 0 5px",
    fontSize: 22,
    color: "#334155",
  },

  emptyText: {
    margin: 0,
    color: "#94A3B8",
    fontSize: 14,
  },

  shopButton: {
    marginTop: 20,
    border: "none",
    borderRadius: 10,
    padding: "12px 20px",
    background: "#FFD814",
    fontWeight: 700,
    cursor: "pointer",
  },
};