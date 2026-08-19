import React, {
  useEffect,
  useState,
} from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FiShoppingCart,
  FiArrowLeft,
  FiCheck,
} from "react-icons/fi";

const CART_STORAGE_KEY = "@cs_cart";

const ConstructionDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { product } = location.state || {};

  const [added, setAdded] = useState(false);

  /* ==========================================
     CHECK PRODUCT
  ========================================== */

  useEffect(() => {
    if (!product) return;

    try {
      const saved =
        localStorage.getItem(
          CART_STORAGE_KEY
        );

      if (saved) {
        const items = JSON.parse(saved);

        const exists = items.some(
          (item) =>
            item.id === product.id
        );

        setAdded(exists);
      }
    } catch (error) {
      console.error(
        "Check cart error:",
        error
      );
    }
  }, [product]);

  /* ==========================================
     ADD TO CART
  ========================================== */

  const handleAddToCart = () => {
    if (!product) return;

    try {
      const saved =
        localStorage.getItem(
          CART_STORAGE_KEY
        );

      let items = saved
        ? JSON.parse(saved)
        : [];

      const alreadyExists =
        items.some(
          (item) =>
            item.id === product.id
        );

      if (!alreadyExists) {
        items.push({
          ...product,
          quantity: 1,
        });

        localStorage.setItem(
          CART_STORAGE_KEY,
          JSON.stringify(items)
        );
      }

      setAdded(true);
    } catch (error) {
      console.error(
        "Cart error:",
        error
      );
    }
  };

  /* ==========================================
     PRODUCT NOT FOUND
  ========================================== */

  if (!product) {
    return (
      <div style={styles.errorContainer}>

        <FiShoppingCart
          size={55}
          color="#CBD5E1"
        />

        <h2>
          Product not found
        </h2>

        <p>
          The construction product
          details are unavailable.
        </p>

        <button
          type="button"
          style={styles.backButton}
          onClick={() =>
            navigate("/Construction")
          }
        >
          <FiArrowLeft size={18} />
          Back to Construction
        </button>

      </div>
    );
  }

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>

        <button
          type="button"
          style={styles.headerBackButton}
          onClick={() =>
            navigate("/Construction")
          }
        >
          <FiArrowLeft size={20} />
        </button>

        <div>
          <h1 style={styles.headerTitle}>
            Construction Details
          </h1>

          <p style={styles.headerSubtitle}>
            Product information
          </p>
        </div>

      </div>

      {/* CONTENT */}

      <div style={styles.content}>

        <div style={styles.card}>

          {/* IMAGE */}

          <div style={styles.imageContainer}>

            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                style={styles.image}
              />
            ) : (
              <div style={styles.noImage}>
                No Image Available
              </div>
            )}

          </div>

          {/* DETAILS */}

          <div style={styles.details}>

            <h2 style={styles.name}>
              {product.name}
            </h2>

            <p style={styles.price}>
              ₹{product.price}
            </p>

            {product.description && (
              <div
                style={
                  styles.descriptionBox
                }
              >
                <h3
                  style={
                    styles.descriptionTitle
                  }
                >
                  Description
                </h3>

                <p
                  style={
                    styles.description
                  }
                >
                  {product.description}
                </p>
              </div>
            )}

            {/* ADD TO CART */}

            <button
              type="button"
              style={{
                ...styles.addButton,
                ...(added
                  ? styles.addedButton
                  : {}),
              }}
              onClick={handleAddToCart}
              disabled={added}
            >
              {added ? (
                <>
                  <FiCheck size={20} />
                  Added to Cart
                </>
              ) : (
                <>
                  <FiShoppingCart
                    size={20}
                  />
                  Add to Cart
                </>
              )}
            </button>

            {/* GO TO CART */}

            {added && (
              <button
                type="button"
                style={styles.viewCartButton}
                onClick={() =>
                  navigate(
                    "/ConstructionCart",
                    {
                      state: {
                        orderType:
                          "constructionOrders",
                      },
                    }
                  )
                }
              >
                View Cart
              </button>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

export default ConstructionDetails;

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

  headerBackButton: {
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
    width: "100%",
    maxWidth: 900,
    margin: "0 auto",
    padding: "30px 20px 70px",
    boxSizing: "border-box",
  },

  card: {
    background: "#FFFFFF",
    borderRadius: 22,
    overflow: "hidden",
    border:
      "1px solid #E5E7EB",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.07)",
  },

  imageContainer: {
    width: "100%",
    height: 400,
    background: "#F8FAFC",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    display: "block",
  },

  noImage: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#94A3B8",
  },

  details: {
    padding: 25,
  },

  name: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: "#111827",
  },

  price: {
    margin: "10px 0 20px",
    fontSize: 25,
    fontWeight: 900,
    color: "#111827",
  },

  descriptionBox: {
    background: "#F8FAFC",
    borderRadius: 14,
    padding: 18,
    border:
      "1px solid #E2E8F0",
    marginBottom: 20,
  },

  descriptionTitle: {
    margin: "0 0 8px",
    fontSize: 17,
    fontWeight: 800,
    color: "#334155",
  },

  description: {
    margin: 0,
    fontSize: 15,
    lineHeight: 1.6,
    color: "#64748B",
  },

  addButton: {
    width: "100%",
    height: 52,
    border: "none",
    borderRadius: 12,
    background: "#FFD814",
    color: "#111827",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer",
  },

  addedButton: {
    background: "#D1D5DB",
    color: "#475569",
    cursor: "default",
  },

  viewCartButton: {
    width: "100%",
    height: 48,
    marginTop: 10,
    border: "1px solid #CBD5E1",
    borderRadius: 12,
    background: "#FFFFFF",
    color: "#334155",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },

  errorContainer: {
    minHeight: "100vh",
    background: "#F5F7FB",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },

  backButton: {
    marginTop: 15,
    border: "none",
    borderRadius: 10,
    background: "#FFD814",
    padding: "12px 18px",
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontWeight: 700,
    cursor: "pointer",
  },
};