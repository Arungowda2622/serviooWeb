import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiShoppingCart,
  FiPlus,
  FiCheck,
  FiLoader,
} from "react-icons/fi";

import { db } from "../firebase/firebaseConfig";
import {
  collection,
  getDocs,
  query,
  limit,
  orderBy,
  startAfter,
} from "firebase/firestore";

const PAGE_SIZE = 8;
const CART_STORAGE_KEY = "@cs_cart";

const Construction = () => {
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState([]);

  const [lastDoc, setLastDoc] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const productsRef = collection(db, "constructions");

  /* ==========================================
     LOAD CART
  ========================================== */

  const loadCart = useCallback(() => {
    try {
      const saved = localStorage.getItem(
        CART_STORAGE_KEY
      );

      if (saved) {
        setCartItems(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Load cart error:", error);
    }
  }, []);

  /* ==========================================
     SAVE CART
  ========================================== */

  useEffect(() => {
    try {
      const cartData = JSON.stringify(cartItems);
      localStorage.setItem(
        CART_STORAGE_KEY,
        cartData
      );
      console.log(
        "Cart saved to localStorage:",
        cartItems
      );
    } catch (error) {
      console.error("Save cart error:", error);
    }
  }, [cartItems]);

  /* ==========================================
     INITIAL CART
  ========================================== */

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  /* ==========================================
     FETCH PRODUCTS
  ========================================== */

  const fetchProducts = useCallback(
    async (loadMore = false) => {
      if (isFetching || (!hasMore && loadMore)) {
        return;
      }

      setIsFetching(true);

      try {
        if (loadMore) {
          setLoadingMore(true);
        } else {
          setInitialLoading(true);
        }

        let q;

        if (loadMore && lastDoc) {
          q = query(
            productsRef,
            orderBy("name"),
            startAfter(lastDoc),
            limit(PAGE_SIZE)
          );
        } else {
          q = query(
            productsRef,
            orderBy("name"),
            limit(PAGE_SIZE)
          );
        }

        const snap = await getDocs(q);

        const newProducts = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (snap.docs.length > 0) {
          setLastDoc(
            snap.docs[snap.docs.length - 1]
          );
        }

        if (snap.docs.length < PAGE_SIZE) {
          setHasMore(false);
        }

        setProducts((prev) =>
          loadMore
            ? [...prev, ...newProducts]
            : newProducts
        );
      } catch (error) {
        console.error(
          "Construction products error:",
          error
        );
      } finally {
        setInitialLoading(false);
        setLoadingMore(false);
        setIsFetching(false);
      }
    },
    [isFetching, hasMore, lastDoc, productsRef]
  );

  useEffect(() => {
    fetchProducts(false);
  }, []);

  /* ==========================================
     INFINITE SCROLL
  ========================================== */

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.scrollY ||
        document.documentElement.scrollTop;

      const windowHeight = window.innerHeight;

      const documentHeight =
        document.documentElement.scrollHeight;

      if (
        scrollTop + windowHeight >=
          documentHeight - 300 &&
        hasMore &&
        !loadingMore &&
        !isFetching
      ) {
        fetchProducts(true);
      }
    };

    window.addEventListener(
      "scroll",
      handleScroll
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, [
    fetchProducts,
    hasMore,
    loadingMore,
    isFetching,
  ]);

  /* ==========================================
     ADD TO CART
  ========================================== */

  const handleAddToCart = (product) => {
    try {
      // Get current cart from localStorage
      const saved = localStorage.getItem(
        CART_STORAGE_KEY
      );
      let currentCart = saved
        ? JSON.parse(saved)
        : [];

      // Check if product already exists
      const exists = currentCart.some(
        (item) => item.id === product.id
      );

      if (exists) {
        console.log(
          "Product already in cart:",
          product.id
        );
        return;
      }

      // Add new product to cart
      const newCart = [
        ...currentCart,
        {
          ...product,
          quantity: 1,
        },
      ];

      // Save directly to localStorage
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(newCart)
      );

      console.log(
        "Product added to cart and saved to localStorage:",
        newCart
      );

      // Update state to reflect the change
      setCartItems(newCart);
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  /* ==========================================
     FILTER
  ========================================== */

  const filteredProducts = useMemo(() => {
    const text = searchText
      .trim()
      .toLowerCase();

    if (!text) {
      return products;
    }

    return products.filter((product) =>
      product.name
        ?.toLowerCase()
        .includes(text)
    );
  }, [products, searchText]);

  /* ==========================================
     CART IDS
  ========================================== */

  const cartIds = useMemo(() => {
    return new Set(
      cartItems.map((item) => item.id)
    );
  }, [cartItems]);

  /* ==========================================
     OPEN DETAILS
  ========================================== */

  const handleDetails = (product) => {
    navigate("/ConstructionDetails", {
      state: {
        product,
      },
    });
  };

  /* ==========================================
     LOADING
  ========================================== */

  if (initialLoading) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.spinner}>
          <FiLoader size={30} />
        </div>

        <p style={styles.loadingText}>
          Loading construction products...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>
            Construction Materials
          </h1>

          <p style={styles.headerSubtitle}>
            Quality materials for your construction needs
          </p>
        </div>

        <button
          type="button"
          style={styles.cartButton}
          onClick={() => {
            console.log(
              "Navigating to cart with items:",
              cartItems
            );
            navigate("/ConstructionCart", {
              state: {
                orderType:
                  "constructionOrders",
                fallbackCart: cartItems,
              },
            });
          }}
        >
          <FiShoppingCart size={22} />

          {cartItems.length > 0 && (
            <span style={styles.cartBadge}>
              {cartItems.length}
            </span>
          )}

          <span>Cart</span>
        </button>
      </div>

      {/* CONTENT */}

      <div style={styles.content}>

        {/* SEARCH */}

        <div style={styles.searchContainer}>
          <FiSearch
            size={21}
            color="#64748B"
          />

          <input
            type="text"
            placeholder="Search construction materials..."
            value={searchText}
            onChange={(e) =>
              setSearchText(e.target.value)
            }
            style={styles.searchInput}
          />
        </div>

        {/* PRODUCT COUNT */}

        <div style={styles.resultRow}>
          <p style={styles.resultText}>
            Showing{" "}
            <strong>
              {filteredProducts.length}
            </strong>{" "}
            products
          </p>
        </div>

        {/* PRODUCTS */}

        {filteredProducts.length > 0 ? (
          <div style={styles.productGrid}>
            {filteredProducts.map((item) => {
              const isAdded = cartIds.has(
                item.id
              );

              return (
                <div
                  key={item.id}
                  style={styles.card}
                >
                  {/* IMAGE */}

                  <div
                    style={styles.imageContainer}
                    onClick={() =>
                      handleDetails(item)
                    }
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={
                          item.name ||
                          "Construction product"
                        }
                        style={styles.image}
                      />
                    ) : (
                      <div
                        style={
                          styles.noImage
                        }
                      >
                        No Image
                      </div>
                    )}
                  </div>

                  {/* DETAILS */}

                  <div style={styles.cardContent}>

                    <h3 style={styles.name}>
                      {item.name}
                    </h3>

                    <p style={styles.price}>
                      ₹{item.price}
                    </p>

                    {item.description && (
                      <p
                        style={
                          styles.description
                        }
                      >
                        {item.description}
                      </p>
                    )}

                    <button
                      type="button"
                      style={{
                        ...styles.addButton,
                        ...(isAdded
                          ? styles.addedButton
                          : {}),
                      }}
                      onClick={() =>
                        handleAddToCart(item)
                      }
                      disabled={isAdded}
                    >
                      {isAdded ? (
                        <>
                          <FiCheck size={17} />
                          Added
                        </>
                      ) : (
                        <>
                          <FiPlus size={17} />
                          Add to Cart
                        </>
                      )}
                    </button>

                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={styles.emptyContainer}>
            <FiSearch
              size={45}
              color="#CBD5E1"
            />

            <h3>
              No products found
            </h3>

            <p>
              Try searching for another
              construction material.
            </p>
          </div>
        )}

        {/* LOAD MORE */}

        {loadingMore && (
          <div style={styles.loadingMore}>
            <div style={styles.smallSpinner}>
              <FiLoader size={22} />
            </div>

            <span>
              Loading more products...
            </span>
          </div>
        )}

        {!hasMore &&
          products.length > 0 && (
            <p style={styles.noMore}>
              No more items
            </p>
          )}
      </div>
    </div>
  );
};

export default Construction;

/* =====================================================
   STYLES
===================================================== */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F5F7FB",
  },

  header: {
    minHeight: 76,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    padding: "15px 25px",
    borderBottom:
      "1px solid #E5E7EB",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: 23,
    fontWeight: 800,
    color: "#111827",
  },

  headerSubtitle: {
    margin: "4px 0 0",
    fontSize: 13,
    color: "#64748B",
  },

  cartButton: {
    position: "relative",
    minWidth: 95,
    height: 45,
    border: "none",
    borderRadius: 12,
    background: "#FFD814",
    color: "#111827",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    fontSize: 14,
    fontWeight: 800,
    cursor: "pointer",
  },

  cartBadge: {
    position: "absolute",
    top: -7,
    right: -7,
    minWidth: 21,
    height: 21,
    borderRadius: "50%",
    background: "#EF4444",
    color: "#FFFFFF",
    fontSize: 11,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
  },

  content: {
    width: "100%",
    maxWidth: 1200,
    margin: "0 auto",
    padding: "25px 20px 70px",
    boxSizing: "border-box",
  },

  searchContainer: {
    height: 55,
    width: "100%",
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    padding: "0 15px",
    boxSizing: "border-box",
    boxShadow:
      "0 3px 12px rgba(0,0,0,0.05)",
  },

  searchInput: {
    flex: 1,
    height: "100%",
    border: "none",
    outline: "none",
    marginLeft: 10,
    background: "transparent",
    fontSize: 15,
    color: "#111827",
  },

  resultRow: {
    margin: "15px 0",
  },

  resultText: {
    margin: 0,
    color: "#64748B",
    fontSize: 14,
  },

  productGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fill, minmax(230px, 1fr))",
    gap: 20,
  },

  card: {
    background: "#FFFFFF",
    borderRadius: 17,
    overflow: "hidden",
    border: "1px solid #E5E7EB",
    boxShadow:
      "0 5px 15px rgba(0,0,0,0.06)",
  },

  imageContainer: {
    width: "100%",
    height: 190,
    background: "#F8FAFC",
    cursor: "pointer",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    display: "block",
    transition:
      "transform 0.3s ease",
  },

  noImage: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#94A3B8",
  },

  cardContent: {
    padding: 15,
  },

  name: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
  },

  price: {
    margin: "7px 0",
    fontSize: 19,
    fontWeight: 800,
    color: "#111827",
  },

  description: {
    margin: "5px 0 12px",
    fontSize: 13,
    lineHeight: 1.4,
    color: "#64748B",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },

  addButton: {
    width: "100%",
    height: 42,
    border: "none",
    borderRadius: 10,
    background: "#FFD814",
    color: "#111827",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    fontSize: 14,
    fontWeight: 800,
    cursor: "pointer",
  },

  addedButton: {
    background: "#D1D5DB",
    cursor: "default",
    color: "#475569",
  },

  loaderContainer: {
    minHeight: "100vh",
    background: "#F5F7FB",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  spinner: {
    width: 45,
    height: 45,
    borderRadius: "50%",
    background: "#FFF7CC",
    color: "#B45309",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
  },

  loadingMore: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 30,
    color: "#64748B",
    fontSize: 14,
  },

  smallSpinner: {
    display: "flex",
    color: "#64748B",
  },

  noMore: {
    textAlign: "center",
    marginTop: 25,
    color: "#94A3B8",
    fontSize: 14,
  },

  emptyContainer: {
    minHeight: 350,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#64748B",
  },
};