import React from "react";
import Header from "../adminScreens/adminHeader/AdminHeader";
import "./CustomerCare.css";

const CustomerCare = () => {
  const callNumber = (phone) => {
    window.location.href = `tel:${phone}`;
  };

  return (
    <div className="customer-care-page">
      <Header title="Customer Support" />

      <div className="customer-care-container">
        {/* Support Icon */}
        <div className="icon-container">
          <span className="support-icon">🎧</span>
        </div>

        {/* Title */}
        <h1 className="title">24×7 Customer Support</h1>

        <p className="description">
          Our support team is always ready to help you with orders,
          payments, delivery issues, or any other questions.
          Feel free to contact us anytime.
        </p>

        {/* Support Card */}
        <div className="support-card">
          <h2 className="card-title">
            Contact Our Support Team
          </h2>

          <button
            className="call-button"
            onClick={() => callNumber("6362775151")}
          >
            📞 6362775151
          </button>

          <button
            className="call-button"
            onClick={() => callNumber("7411550116")}
          >
            📞 7411550116
          </button>
        </div>

        {/* Footer */}
        <div className="footer-box">
          <span className="footer-text">
            🟢 Available 24 Hours • 7 Days a Week
          </span>
        </div>
      </div>
    </div>
  );
};

export default CustomerCare;