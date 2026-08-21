import React, { useState } from "react";
import { FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import { updatePassword } from "firebase/auth";
import Header from "../adminScreens/adminHeader/AdminHeader";
import { waitForAuthUser } from "../utils/authUtils";

import "./ChangePassword.css";

const ChangePassword = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      alert("Enter new password");
      return;
    }

    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const user = await waitForAuthUser();

      if (!user || user._cached) {
        alert("Please login again before changing password.");
        return;
      }

      await updatePassword(user, newPassword);

      alert("Password updated successfully 🔐");

      // Go back to previous page
      navigate(-1);
    } catch (error) {
      console.log("Password update error:", error);

      if (error.code === "auth/requires-recent-login") {
        alert(
          "Please login again before changing password."
        );
      } else {
        alert(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <Header title="Change Password" />

      <div className="password-card">
        <form onSubmit={handleUpdatePassword}>
          {/* New Password */}

          <div className="input-box">
            <FaLock className="lock-icon" />

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(e.target.value)
              }
              className="password-input"
            />
          </div>

          {/* Confirm Password */}

          <div className="input-box">
            <FaLock className="lock-icon" />

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              className="password-input"
            />
          </div>

          {/* Update Button */}

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="loader"></span>
            ) : (
              "Update Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;