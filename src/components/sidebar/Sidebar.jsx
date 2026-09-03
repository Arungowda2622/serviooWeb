import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut, deleteUser } from "firebase/auth";
import colors from "../theme/colors";
import { deleteDoc, doc } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";
import { getUserRole } from "../utils/authUtils";
import {
    FiHome,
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
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadUserRole = async () => {
            const role = await getUserRole();

            if (isMounted) {
                setIsAdmin(role === "admin");
            }
        };

        loadUserRole();

        return () => {
            isMounted = false;
        };
    }, [user]);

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
            label: "Home",
            icon: FiHome,
            path: "/",
        },
        {
            label: "Enquiries",
            icon: FiShoppingBag,
            path: "/Enquiries",
        },
        ...(isAdmin ? [{
            label: "Admin Settings",
            icon: FiSettings,
            path: "/adminHome",
        }] : []),
        {
            label: "Change Password",
            icon: FiLock,
            path: "/change-password",
        },
        {
            label: "Customer Support",
            icon: FiHelpCircle,
            path: "/customer-care",
        },
        {
            label: "Delete Account",
            icon: FiTrash2,
            path: "/delete-account",
        },
    ];



    const handleDeleteAccount = async () => {
        const confirmDelete = window.confirm(
            "Are you sure you want to permanently delete your account? This action cannot be undone."
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const user = auth.currentUser;

            if (!user) {
                alert("User not found");
                return;
            }

            const uid = user.uid;

            // 1. Delete Firestore user data
            await deleteDoc(doc(db, "users", uid));

            // 2. Delete Firebase Auth user
            await deleteUser(user);

            // 3. Clear local storage
            localStorage.removeItem("user");

            console.log("Account deleted successfully");

            alert("Your account has been deleted successfully.");

            // Optional: redirect to login page
            // navigate("/login");

        } catch (error) {
            console.log("Delete error:", error);

            if (error.code === "auth/requires-recent-login") {
                alert(
                    "Please login again and try deleting your account."
                );
            } else {
                alert("Failed to delete account");
            }
        }
    };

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
                                        if (item.label === "Delete Account") {
                                            handleDeleteAccount();
                                        } else {
                                            navigate(item.path);
                                        }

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
