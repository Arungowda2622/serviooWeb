import React from "react";
import { IoArrowBackOutline, IoCartOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import "./AdminHeader.css";

const AdminHeader = ({
  title,
  cartCount = 0,
  onCartPress,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    console.log("clicking");
    navigate(-1);
  };

  return (
    <header className="header-container">
      
      {/* LEFT SIDE */}
      <div
        className="header-left"
        onClick={handleBack}
        role="button"
      >
        <IoArrowBackOutline
          size={26}
          className="back-icon"
        />

        <h2 className="header-title">
          {title || "Drop"}
        </h2>
      </div>

      {/* CART */}
      {onCartPress && (
        <button
          className="cart-container"
          onClick={onCartPress}
        >
          <IoCartOutline
            size={26}
            color="#333"
          />

          {cartCount > 0 && (
            <span className="cart-badge">
              {cartCount}
            </span>
          )}
        </button>
      )}

    </header>
  );
};

export default AdminHeader;