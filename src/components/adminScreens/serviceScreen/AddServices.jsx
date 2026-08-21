import React, { useEffect, useState } from "react";
import Header from "../adminHeader/AdminHeader";
import { db } from "../../firebase/firebaseConfig";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdClose,
} from "react-icons/md";

import "./AddServices.css";

const AddServices = () => {
  const [services, setServices] = useState([]);
  const [serviceName, setServiceName] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* ================= FETCH SERVICES ================= */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "services"),
      (snapshot) => {
        const list = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setServices(list);
      },
      (error) => {
        console.error("Firestore error:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  /* ================= ADD / UPDATE ================= */

  const handleSaveService = async () => {
    if (!serviceName.trim()) {
      alert("Please enter service name");
      return;
    }

    setSaving(true);

    try {
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        alert("User session not found. Please login again.");
        return;
      }

      if (editId) {
        await updateDoc(doc(db, "services", editId), {
          name: serviceName.trim(),
        });
      } else {
        await addDoc(collection(db, "services"), {
          userId: user.uid,
          name: serviceName.trim(),
          createdAt: new Date().toISOString(),
        });
      }

      setServiceName("");
      setEditId(null);
      setModalVisible(false);
    } catch (error) {
      console.error("Save error:", error);
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  /* ================= DELETE ================= */

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await deleteDoc(doc(db, "services", id));
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete service");
    } finally {
      setDeletingId(null);
    }
  };

  /* ================= EDIT ================= */

  const handleEdit = (item) => {
    setServiceName(item.name);
    setEditId(item.id);
    setModalVisible(true);
  };

  /* ================= OPEN ADD MODAL ================= */

  const openAddModal = () => {
    setServiceName("");
    setEditId(null);
    setModalVisible(true);
  };

  return (
    <div className="services-page">
      <Header title="Services Manager" />

      {/* ADD BUTTON */}
      <button className="add-btn" onClick={openAddModal}>
        <MdAdd size={22} />
        Add Service
      </button>

      {/* SERVICES LIST */}
      <div className="services-list">
        {services.length === 0 ? (
          <div className="empty-state">
            No services available
          </div>
        ) : (
          services.map((item) => (
            <div className="service-card" key={item.id}>
              <span className="service-name">
                {item.name}
              </span>

              <div className="action-buttons">
                <button
                  className="icon-btn edit-btn"
                  onClick={() => handleEdit(item)}
                  title="Edit"
                >
                  <MdEdit size={22} />
                </button>

                <button
                  className="icon-btn delete-btn"
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  title="Delete"
                >
                  {deletingId === item.id ? (
                    <span className="spinner-small" />
                  ) : (
                    <MdDelete size={22} />
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL */}
      {modalVisible && (
        <div
          className="modal-overlay"
          onClick={() => setModalVisible(false)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                {editId ? "Edit Service" : "Add Service"}
              </h2>

              <button
                className="close-btn"
                onClick={() => setModalVisible(false)}
              >
                <MdClose size={24} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Service Name"
              className="service-input"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSaveService();
                }
              }}
            />

            <button
              className="save-btn"
              onClick={handleSaveService}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editId
                ? "Update Service"
                : "Save Service"}
            </button>

            <button
              className="cancel-btn"
              onClick={() => setModalVisible(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddServices;