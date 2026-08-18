import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import colors from "../theme/colors";
import {
  FiMenu,
  FiX,
  FiLogOut,
  FiSettings,
  FiLock,
  FiHelpCircle,
  FiTrash2,
  FiShoppingBag,
} from "react-icons/fi";
import "./Sidebar.css";

const Sidebar = ({ user }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState(null);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const toggleMenu = (menuName) => {
    setExpandedMenu(expandedMenu === menuName ? null : menuName);
  };

  const menuItems = [
  {
    label: "My Orders",
    icon: FiShoppingBag,
    path: "/",
  },
  {
    label: "Admin Settings",
    icon: FiSettings,
    path: "/admin-settings",
  },
  {
    label: "Change Password",
    icon: FiLock,
    path: "/change-password",
  },
  {
    label: "Customer Support",
    icon: FiHelpCircle,
    path: "/customer-support",
  },
  {
    label: "Delete Account",
    icon: FiTrash2,
    path: "/delete-account",
  },
];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar} />}

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <h2 style={{ margin: 0, color: colors.primary }}>LSB</h2>
          </div>
        </div>

        {/* User Info */}
        <div className="sidebar-user">
          <div className="user-avatar">
            {user?.email?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="user-info">
            <p className="user-name">
              {user?.displayName || user?.email?.split("@")[0] || "User"}
            </p>
            <p className="user-email">{user?.email}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label}>
                <button
                  className="nav-item"
                  onClick={() => {
                    navigate(item.path);
                    setIsOpen(false);
                  }}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              </div>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FiLogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
