import React from "react";
import { useNavigate } from "react-router-dom";
import {
  IoPersonAddOutline,
  IoCubeOutline,
  IoCashOutline,
  IoConstructOutline,
  IoHammerOutline,
  IoCartOutline,
  IoCarOutline,
  IoStorefrontOutline,
  IoPeopleOutline,
  IoRestaurantOutline,
  IoBusinessOutline,
  IoPersonCircleOutline,
  IoHomeOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";

import "./AdminHome.css";

const AdminHome = () => {
  const navigate = useNavigate();

  const buttons = [
    {
      title: "Admin",
      icon: <IoPersonAddOutline />,
      gradient: ["#667eea", "#764ba2"],
      onClick: () => navigate("/addAdmin"),
    },
    {
      title: "Services",
      icon: <IoConstructOutline />,
      gradient: ["#8e2de2", "#c471ed"],
      onClick: () => navigate("/AddServices"),
    },
    {
      title: "ManPower",
      icon: <IoHammerOutline />,
      gradient: ["#11998e", "#38ef7d"],
      onClick: () => navigate("/AddManPower"),
    },
    {
      title: "Orders",
      icon: <IoCartOutline />,
      gradient: ["#f7971e", "#ffd200"],
      onClick: () => navigate("/UpdateOrders"),
    },
    {
      title: "Users",
      icon: <IoPeopleOutline />,
      gradient: ["#36d1dc", "#5b86e5"],
      onClick: () => navigate("/Users"),
    },
    {
      title: "Construction",
      icon: <IoBusinessOutline />,
      gradient: ["#485563", "#29323c"],
      onClick: () => navigate("/AddConstruction"),
    },


    {
      title: "Add Home",
      icon: <IoHomeOutline />,
      gradient: ["#ff512f", "#dd2476"],
      onClick: () => navigate("/AddHome"),
    },
    {
      title: "Add Property",
      icon: <IoCashOutline />,
      gradient: ["#2193b0", "#6dd5ed"],
      onClick: () => navigate("/AddProperties"),
    },
    {
      title: "Civic Assist",
      icon: <IoShieldCheckmarkOutline />,
      gradient: ["#00b09b", "#96c93d"],
      onClick: () => navigate("/AddCivicAssist"),
    },
  ];

  return (
    <div className="dashboard">

      {/* HEADER */}
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
      </div>

      {/* BANNER */}
      <div className="banner">
        <h1>Welcome, Admin 👋</h1>

        <p>
          Manage your app's content and settings easily
        </p>
      </div>

      {/* DASHBOARD CONTENT */}
      <div className="dashboard-container">

        <div className="button-grid">
          {buttons.map((btn) => (
            <button
              key={btn.title}
              className="dashboard-card"
              onClick={btn.onClick}
              style={{
                background: `linear-gradient(
                  135deg,
                  ${btn.gradient[0]},
                  ${btn.gradient[1]}
                )`,
              }}
            >
              <div className="card-icon">
                {btn.icon}
              </div>

              <span className="card-title">
                {btn.title}
              </span>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
};

export default AdminHome;