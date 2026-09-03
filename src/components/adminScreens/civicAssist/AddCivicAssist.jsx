import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiShield,
  FiLoader,
} from "react-icons/fi";

import { db } from "../../firebase/firebaseConfig";
import { waitForAuthUser } from "../../utils/authUtils";

import "./AddCivicAssist.css";

const AddCivicAssist = () => {
  const navigate = useNavigate();

  const [civicAssistList, setCivicAssistList] = useState([]);
  const [name, setName] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* =====================================================
     FETCH CIVIC ASSIST DATA
  ===================================================== */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "civic_assist"),
      (snapshot) => {
        const list = [];

        snapshot.forEach((d) => {
          list.push({
            id: d.id,
            ...d.data(),
          });
        });

        setCivicAssistList(list);
      },
      (error) => {
        console.error("Civic Assist fetch error:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  /* =====================================================
     ADD / UPDATE
  ===================================================== */

  const handleSave = async () => {
    if (!name.trim()) {
      window.alert("Enter Civic Assist Type");
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      const user = await waitForAuthUser();

      if (!user) {
        window.alert(
          "Still loading your session. Please try again in a moment."
        );
        return;
      }

      /* ================= UPDATE ================= */

      if (editId) {
        await updateDoc(doc(db, "civic_assist", editId), {
          name: name.trim(),
          updatedAt: new Date().toISOString(),
        });
      }

      /* ================= ADD ================= */

      else {
        await addDoc(collection(db, "civic_assist"), {
          userId: user.uid,
          name: name.trim(),
          createdAt: new Date().toISOString(),
        });
      }

      // Reset form
      setName("");
      setEditId(null);
      setModalVisible(false);
    } catch (error) {
      console.error("Civic Assist save error:", error);

      window.alert(
        "Unable to save Civic Assist. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     DELETE
  ===================================================== */

  const handleDelete = async (id) => {
    if (deletingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);

    try {
      await deleteDoc(doc(db, "civic_assist", id));
    } catch (error) {
      console.error("Delete error:", error);

      window.alert("Unable to delete this item.");
    } finally {
      setDeletingId(null);
    }
  };

  /* =====================================================
     EDIT
  ===================================================== */

  const handleEdit = (item) => {
    setName(item.name || "");
    setEditId(item.id);
    setModalVisible(true);
  };

  /* =====================================================
     OPEN ADD MODAL
  ===================================================== */

  const handleAdd = () => {
    setName("");
    setEditId(null);
    setModalVisible(true);
  };

  /* =====================================================
     CLOSE MODAL
  ===================================================== */

  const handleCloseModal = () => {
    if (saving) return;

    setName("");
    setEditId(null);
    setModalVisible(false);
  };

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="civic-main">

      {/* HEADER */}

      <div className="civic-header">
        <button
          className="back-button"
          onClick={() => navigate(-1)}
        >
          ←
        </button>

        <h1>Civic Assist Manager</h1>
      </div>

      {/* ADD BUTTON */}

      <button
        className="civic-add-btn"
        onClick={handleAdd}
      >
        <FiPlus size={22} />
        <span>Add Civic Assist</span>
      </button>

      {/* LIST */}

      <div className="civic-list">

        {civicAssistList.length === 0 ? (
          <div className="civic-empty">
            <FiShield size={45} />

            <p>No Civic Assist items found</p>
          </div>
        ) : (
          civicAssistList.map((item) => (
            <div
              className="civic-card"
              key={item.id}
            >

              {/* NAME */}

              <div className="civic-name">
                {item.name}
              </div>

              {/* ACTION BUTTONS */}

              <div className="civic-actions">

                {/* EDIT */}

                <button
                  className="civic-edit-btn"
                  onClick={() => handleEdit(item)}
                  title="Edit"
                >
                  <FiEdit2 size={21} />
                </button>

                {/* DELETE */}

                <button
                  className="civic-delete-btn"
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  title="Delete"
                >
                  {deletingId === item.id ? (
                    <FiLoader
                      size={21}
                      className="civic-spinner"
                    />
                  ) : (
                    <FiTrash2 size={21} />
                  )}
                </button>

              </div>
            </div>
          ))
        )}

      </div>

      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {modalVisible && (
        <div
          className="civic-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              handleCloseModal();
            }
          }}
        >
          <div className="civic-modal">

            {/* TITLE */}

            <h2>
              {editId
                ? "Edit Civic Assist"
                : "Add Civic Assist"}
            </h2>

            {/* INPUT */}

            <input
              type="text"
              placeholder="Ex: Birth Certificate"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={saving}
              autoCapitalize="words"
              autoFocus
            />

            {/* SAVE */}

            <button
              className="civic-save-btn"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <FiLoader className="civic-spinner" size={20} />
              ) : (
                editId ? "Update" : "Save"
              )}
            </button>

            {/* CANCEL */}

            <button
              className="civic-cancel-btn"
              onClick={handleCloseModal}
              disabled={saving}
            >
              Cancel
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default AddCivicAssist;