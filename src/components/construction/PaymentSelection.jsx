import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiLoader,
  FiCheck,
} from "react-icons/fi";

const CART_STORAGE_KEY = "@cs_cart";
const PENDING_ORDER_KEY = "@pending_order";

const PaymentSelection = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const orderData = location.state || {};
  const { total = 0, cartItems = [] } = orderData;

  const [paymentMethod, setPaymentMethod] =
    useState("");
  const [isProcessing, setIsProcessing] =
    useState(false);
  const [orderPlaced, setOrderPlaced] =
    useState(false);

  /* ==========================================
     HANDLE PAYMENT PROCESSING
  ========================================== */

  const handleConfirmBooking = async () => {
    if (!paymentMethod) {
      window.alert(
        "Please select a payment method"
      );
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise((resolve) =>
        setTimeout(resolve, 2000)
      );

      // Store order confirmation
      const orderDetails = {
        ...orderData,
        paymentMethod,
        orderId: `ORD-${Date.now()}`,
        status: "confirmed",
        confirmedAt: new Date().toISOString(),
      };

      // Clear cart ONLY AFTER successful booking
      localStorage.removeItem(
        CART_STORAGE_KEY
      );
      sessionStorage.removeItem(
        PENDING_ORDER_KEY
      );

      setOrderPlaced(true);

      // Show success and redirect
      setTimeout(() => {
        navigate("/", {
          state: {
            bookingSuccess: true,
            orderDetails,
          },
        });
      }, 2000);
    } catch (error) {
      console.error(
        "Payment processing error:",
        error
      );
      window.alert("Payment failed. Try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!orderData || !cartItems.length) {
    return (
      <div style={styles.page}>
        <div style={styles.errorContainer}>
          <h2>Invalid Order</h2>
          <p>No items in order</p>
          <button
            style={styles.backLink}
            onClick={() =>
              navigate("/ConstructionCart")
            }
          >
            Back to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <button
          type="button"
          style={styles.backButton}
          onClick={() =>
            navigate("/ConstructionCart")
          }
          disabled={isProcessing}
        >
          <FiArrowLeft size={20} />
        </button>
        <h1 style={styles.title}>
          Complete Payment
        </h1>
      </div>

      {/* CONTENT */}
      <div style={styles.content}>
        {orderPlaced ? (
          <div style={styles.successContainer}>
            <div style={styles.checkCircle}>
              <FiCheck size={50} color="white" />
            </div>
            <h2 style={styles.successTitle}>
              Order Confirmed!
            </h2>
            <p style={styles.successText}>
              Your booking has been placed
              successfully.
            </p>
            <p style={styles.orderId}>
              Order ID:{" "}
              <strong>
                {orderData.timestamp}
              </strong>
            </p>
            <p style={styles.successSubtext}>
              Redirecting to home...
            </p>
          </div>
        ) : (
          <>
            {/* ORDER SUMMARY */}
            <div style={styles.summary}>
              <h3 style={styles.summaryTitle}>
                Order Summary
              </h3>

              <div style={styles.itemsList}>
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    style={styles.summaryItem}
                  >
                    <span style={styles.itemName}>
                      {item.name} × {item.quantity}
                    </span>
                    <span
                      style={styles.itemPrice}
                    >
                      ₹
                      {Number(item.price || 0) *
                        item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div style={styles.divider}></div>

              <div style={styles.totalRow}>
                <span style={styles.totalLabel}>
                  Total Amount
                </span>
                <span style={styles.totalAmount}>
                  ₹{total}
                </span>
              </div>
            </div>

            {/* PAYMENT METHODS */}
            <div style={styles.paymentSection}>
              <h3 style={styles.sectionTitle}>
                Select Payment Method
              </h3>

              <div
                style={
                  styles.paymentOptions
                }
              >
                {[
                  {
                    id: "card",
                    label: "Credit/Debit Card",
                    icon: "💳",
                  },
                  {
                    id: "upi",
                    label: "UPI",
                    icon: "📱",
                  },
                  {
                    id: "wallet",
                    label: "Wallet",
                    icon: "👛",
                  },
                  {
                    id: "cod",
                    label: "Cash on Delivery",
                    icon: "💰",
                  },
                ].map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    style={{
                      ...styles.paymentOption,
                      ...(paymentMethod ===
                      method.id
                        ? styles.paymentOptionActive
                        : {}),
                    }}
                    onClick={() =>
                      setPaymentMethod(
                        method.id
                      )
                    }
                    disabled={isProcessing}
                  >
                    <span
                      style={styles.methodIcon}
                    >
                      {method.icon}
                    </span>
                    <span
                      style={styles.methodLabel}
                    >
                      {method.label}
                    </span>
                    {paymentMethod ===
                      method.id && (
                      <FiCheck
                        size={18}
                        style={styles.checkmark}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* TERMS */}
            <div style={styles.termsSection}>
              <label
                style={styles.checkboxLabel}
              >
                <input type="checkbox" />
                <span>
                  I agree to the terms and
                  conditions
                </span>
              </label>
            </div>

            {/* CONFIRM BUTTON */}
            <div style={styles.footer}>
              <button
                type="button"
                style={{
                  ...styles.confirmButton,
                  ...(isProcessing
                    ? styles.buttonDisabled
                    : {}),
                }}
                onClick={
                  handleConfirmBooking
                }
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <FiLoader
                      size={18}
                      style={styles.spinner}
                    />
                    Processing...
                  </>
                ) : (
                  "Confirm & Pay ₹" + total
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentSelection;

/* =====================================================
   STYLES
===================================================== */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F5F7FB",
    paddingBottom: 80,
  },

  header: {
    height: 70,
    background: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: "0 25px",
    borderBottom:
      "1px solid #E5E7EB",
    boxSizing: "border-box",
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

  title: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
    color: "#111827",
  },

  content: {
    maxWidth: 600,
    width: "100%",
    margin: "0 auto",
    padding: "25px 20px",
    boxSizing: "border-box",
  },

  errorContainer: {
    background: "#FFFFFF",
    borderRadius: 15,
    padding: 40,
    textAlign: "center",
    margin: "30px auto",
  },

  /* Summary Section */
  summary: {
    background: "#FFFFFF",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    border: "1px solid #E5E7EB",
    boxShadow:
      "0 4px 12px rgba(0,0,0,0.05)",
  },

  summaryTitle: {
    margin: "0 0 15px",
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
  },

  itemsList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },

  summaryItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 14,
  },

  itemName: {
    color: "#64748B",
    fontWeight: 500,
  },

  itemPrice: {
    color: "#111827",
    fontWeight: 700,
  },

  divider: {
    height: 1,
    background: "#E5E7EB",
    margin: "15px 0",
  },

  totalRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: 600,
  },

  totalAmount: {
    fontSize: 20,
    fontWeight: 800,
    color: "#111827",
  },

  /* Payment Section */
  paymentSection: {
    background: "#FFFFFF",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    border: "1px solid #E5E7EB",
    boxShadow:
      "0 4px 12px rgba(0,0,0,0.05)",
  },

  sectionTitle: {
    margin: "0 0 15px",
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
  },

  paymentOptions: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(120px, 1fr))",
    gap: 10,
  },

  paymentOption: {
    padding: 15,
    border: "2px solid #E5E7EB",
    borderRadius: 12,
    background: "#FFFFFF",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
    transition: "all 0.2s ease",
  },

  paymentOptionActive: {
    borderColor: "#FFD814",
    background: "#FFFCF0",
  },

  methodIcon: {
    fontSize: 28,
  },

  methodLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: "#111827",
    textAlign: "center",
  },

  checkmark: {
    color: "#FFD814",
    marginTop: 5,
  },

  /* Terms */
  termsSection: {
    marginBottom: 20,
  },

  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    color: "#64748B",
    cursor: "pointer",
  },

  /* Footer */
  footer: {
    position: "fixed",
    left: 0,
    right: 0,
    bottom: 0,
    background: "#FFFFFF",
    borderTop:
      "1px solid #E5E7EB",
    padding: "15px 20px",
    boxShadow:
      "0 -5px 20px rgba(0,0,0,0.08)",
    display: "flex",
    justifyContent: "center",
  },

  confirmButton: {
    width: "100%",
    maxWidth: 500,
    height: 48,
    border: "none",
    borderRadius: 12,
    background: "#FFD814",
    color: "#111827",
    fontSize: 16,
    fontWeight: 800,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    transition: "all 0.2s ease",
  },

  buttonDisabled: {
    opacity: 0.6,
    cursor: "not-allowed",
  },

  spinner: {
    animation:
      "spin 1s linear infinite",
  },

  /* Success State */
  successContainer: {
    minHeight: 400,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
  },

  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: "50%",
    background: "#22C55E",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    animation:
      "scaleIn 0.4s ease-out",
  },

  successTitle: {
    margin: "0 0 10px",
    fontSize: 24,
    fontWeight: 800,
    color: "#111827",
  },

  successText: {
    margin: "0 0 15px",
    color: "#64748B",
    fontSize: 15,
  },

  orderId: {
    margin: 0,
    color: "#64748B",
    fontSize: 13,
  },

  successSubtext: {
    margin: "15px 0 0",
    color: "#94A3B8",
    fontSize: 12,
  },

  backLink: {
    marginTop: 15,
    border: "none",
    borderRadius: 10,
    padding: "10px 20px",
    background: "#FFD814",
    fontWeight: 700,
    cursor: "pointer",
  },
};
