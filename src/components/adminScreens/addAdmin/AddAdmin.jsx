import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";

import { auth, db } from "../../firebase/firebaseConfig";
import Header from "../adminHeader/AdminHeader";

import "./AddAdmin.css";

const AddAdmin = () => {
  const [admins, setAdmins] = useState([]);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const [adminDetails, setAdminDetails] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [editingAdmin, setEditingAdmin] = useState(null);

  /* ---------------- FETCH ADMINS REAL-TIME ---------------- */

  useEffect(() => {
    const q = query(
      collection(db, "users"),
      where("role", "==", "admin")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setAdmins(data);
    });

    return () => unsubscribe();
  }, []);

  /* ---------------- ADD ADMIN ---------------- */

  const handleAddAdmin = async () => {
    const { fullName, email, phone, password } = adminDetails;

    if (!fullName || !email || !phone || !password) {
      alert("All fields are required");
      return;
    }

    try {
      // Check email
      const emailSnap = await getDocs(
        query(
          collection(db, "users"),
          where("email", "==", email)
        )
      );

      if (!emailSnap.empty) {
        alert("Email already exists!");
        return;
      }

      // Check phone
      const phoneSnap = await getDocs(
        query(
          collection(db, "users"),
          where("phone", "==", phone)
        )
      );

      if (!phoneSnap.empty) {
        alert("Phone already exists!");
        return;
      }

      // Create Firebase Auth user
      const userCred =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // Save admin details
      await setDoc(
        doc(db, "users", userCred.user.uid),
        {
          uid: userCred.user.uid,
          fullName,
          email,
          phone,
          role: "admin",
          createdAt: serverTimestamp(),
        }
      );

      setAdminDetails({
        fullName: "",
        email: "",
        phone: "",
        password: "",
      });

      setAddModalVisible(false);

      alert("Admin added successfully!");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  /* ---------------- EDIT ADMIN ---------------- */

  const handleEditSave = async () => {
    if (!editingAdmin) return;

    try {
      await updateDoc(
        doc(db, "users", editingAdmin.id),
        {
          fullName: editingAdmin.fullName,
          phone: editingAdmin.phone,
        }
      );

      setEditModalVisible(false);
      setEditingAdmin(null);

      alert("Admin updated successfully!");
    } catch (error) {
      console.error(error);
      alert("Update failed");
    }
  };

  /* ---------------- DELETE ADMIN ---------------- */

  const handleDeleteAdmin = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this admin?"
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "users", id));

      alert("Admin deleted successfully!");
    } catch (error) {
      console.error(error);
      alert("Could not delete admin");
    }
  };

  return (
    <div className="admin-page">
      <Header title="Admin Manager" />

      <div className="admin-container">

        {/* ADD ADMIN BUTTON */}

        <button
          className="add-btn"
          onClick={() => setAddModalVisible(true)}
        >
          + Add Admin
        </button>

        {/* ADMIN LIST */}

        <div className="admin-list">
          {admins.length === 0 ? (
            <div className="empty-state">
              No admins found
            </div>
          ) : (
            admins.map((item) => (
              <div className="admin-card" key={item.id}>

                <h3 className="admin-name">
                  {item.fullName}
                </h3>

                <p className="admin-info">
                  📧 {item.email}
                </p>

                <p className="admin-info">
                  📞 {item.phone}
                </p>

                <div className="button-row">

                  <button
                    className="edit-btn"
                    onClick={() => {
                      setEditingAdmin(item);
                      setEditModalVisible(true);
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDeleteAdmin(item.id)
                    }
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))
          )}
        </div>
      </div>

      {/* ================= ADD ADMIN MODAL ================= */}

      {addModalVisible && (
        <div className="modal-overlay">

          <div className="modal-box">

            <h2>Add New Admin</h2>

            <input
              type="text"
              placeholder="Full Name"
              value={adminDetails.fullName}
              onChange={(e) =>
                setAdminDetails({
                  ...adminDetails,
                  fullName: e.target.value,
                })
              }
            />

            <input
              type="email"
              placeholder="Email"
              value={adminDetails.email}
              onChange={(e) =>
                setAdminDetails({
                  ...adminDetails,
                  email: e.target.value,
                })
              }
            />

            <input
              type="tel"
              placeholder="Phone"
              maxLength="10"
              value={adminDetails.phone}
              onChange={(e) =>
                setAdminDetails({
                  ...adminDetails,
                  phone: e.target.value,
                })
              }
            />

            <input
              type="password"
              placeholder="Password"
              value={adminDetails.password}
              onChange={(e) =>
                setAdminDetails({
                  ...adminDetails,
                  password: e.target.value,
                })
              }
            />

            <button
              className="save-btn"
              onClick={handleAddAdmin}
            >
              Submit
            </button>

            <button
              className="cancel-btn"
              onClick={() =>
                setAddModalVisible(false)
              }
            >
              Cancel
            </button>

          </div>
        </div>
      )}

      {/* ================= EDIT ADMIN MODAL ================= */}

      {editModalVisible && editingAdmin && (
        <div className="modal-overlay">

          <div className="modal-box">

            <h2>Edit Admin</h2>

            <input
              type="text"
              placeholder="Full Name"
              value={editingAdmin.fullName || ""}
              onChange={(e) =>
                setEditingAdmin({
                  ...editingAdmin,
                  fullName: e.target.value,
                })
              }
            />

            <input
              type="tel"
              placeholder="Phone"
              maxLength="10"
              value={editingAdmin.phone || ""}
              onChange={(e) =>
                setEditingAdmin({
                  ...editingAdmin,
                  phone: e.target.value,
                })
              }
            />

            <button
              className="save-btn"
              onClick={handleEditSave}
            >
              Save
            </button>

            <button
              className="cancel-btn"
              onClick={() => {
                setEditModalVisible(false);
                setEditingAdmin(null);
              }}
            >
              Cancel
            </button>

          </div>
        </div>
      )}
    </div>
  );
};

export default AddAdmin;