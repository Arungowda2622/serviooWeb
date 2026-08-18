import React from "react";
import Sidebar from "../sidebar/Sidebar";
import "./Layout.css";

const Layout = ({ user, children }) => {
  return (
    <div className="layout-container">
      <Sidebar user={user} />
      <main className="layout-main">
        {children}
      </main>
    </div>
  );
};

export default Layout;
