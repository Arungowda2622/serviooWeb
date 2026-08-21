import React, { useEffect, useState } from "react";
import Header from "../adminHeader/AdminHeader";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";
import "./Users.css";

const ROLES = ["all", "admin", "user", "driver", "shopowner"];

const Users = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedRole, setSelectedRole] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [selectedRole, users]);

  /* ---------------- FETCH USERS ---------------- */

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const q = query(collection(db, "users"));
      const querySnapshot = await getDocs(q);

      const usersList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setUsers(usersList);
      setFilteredUsers(usersList);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FILTER USERS ---------------- */

  const applyFilter = () => {
    if (selectedRole === "all") {
      setFilteredUsers(users);
      return;
    }

    const filtered = users.filter((user) => {
      const role = (user.role || "user").toLowerCase().trim();

      return role === selectedRole;
    });

    setFilteredUsers(filtered);
  };

  /* ---------------- FORMAT ROLE ---------------- */

  const formatRoleLabel = (role) => {
    if (role === "all") return "All";

    if (role === "shopowner") {
      return "Shop Owner";
    }

    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  /* ---------------- GET INITIALS ---------------- */

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="users-page">
      <Header title="Users" />

      {/* ROLE FILTER */}

      <div className="filter-container">
        {ROLES.map((role) => (
          <button
            key={role}
            className={`filter-btn ${
              selectedRole === role ? "active" : ""
            }`}
            onClick={() => setSelectedRole(role)}
          >
            {formatRoleLabel(role)}
          </button>
        ))}
      </div>

      {/* USER COUNT */}

      <div className="users-content">
        <p className="count-text">
          {filteredUsers.length} Users Found
        </p>

        {/* LOADING */}

        {loading ? (
          <div className="loader">
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="users-list">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((item) => {
                const role = (
                  item.role || "user"
                )
                  .toLowerCase()
                  .trim();

                const initials = getInitials(item.fullName);

                return (
                  <div className="user-card" key={item.id}>
                    
                    {/* LEFT SIDE */}

                    <div className="user-left">
                      <div className="avatar">
                        {initials}
                      </div>

                      <div className="user-info">
                        <h3>
                          {item.fullName || "No Name"}
                        </h3>

                        <p>
                          {item.phone || "No phone"}
                        </p>
                      </div>
                    </div>

                    {/* ROLE */}

                    <div className={`role-badge role-${role}`}>
                      <span className={`role-text role-text-${role}`}>
                        {formatRoleLabel(role)}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-container">
                <p>No users found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Users;