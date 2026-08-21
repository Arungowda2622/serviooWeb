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

import { waitForAuthUser } from "../../utils/authUtils";

import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdClose,
} from "react-icons/md";

import "./AddManPower.css";

const AddManPower = () => {
  const [manpowerList, setManpowerList] = useState([]);
  const [name, setName] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "manpower_types"),
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setManpowerList(list);
      },
      (error) => {
        console.error("Firestore error:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  /* ================= OPEN ADD MODAL ================= */

  const handleAdd = () => {
    setName("");
    setEditId(null);
    setModalVisible(true);
  };

  /* ================= ADD / UPDATE ================= */

  const handleSave = async () => {
    if (!name.trim()) {
      alert("Please enter ManPower Type");
      return;
    }

    setSaving(true);

    try {
      const user = await waitForAuthUser();

      if (!user) {
        alert(
          "Still loading your session. Please try again in a moment."
        );
        return;
      }

      if (editId) {
        /* UPDATE */

        await updateDoc(
          doc(db, "manpower_types", editId),
          {
            name: name.trim(),
          }
        );
      } else {
        /* ADD */

        await addDoc(
          collection(db, "manpower_types"),
          {
            userId: user.uid,
            name: name.trim(),
            createdAt: new Date().toISOString(),
          }
        );
      }

      setName("");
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
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this ManPower type?"
    );

    if (!confirmDelete) return;

    setDeletingId(id);

    try {
      await deleteDoc(
        doc(db, "manpower_types", id)
      );
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete");
    } finally {
      setDeletingId(null);
    }
  };

  /* ================= EDIT ================= */

  const handleEdit = (item) => {
    setName(item.name || "");
    setEditId(item.id);
    setModalVisible(true);
  };

  return (
    <div className="manpower-main">

      <Header title="ManPower Manager" />

      {/* ADD BUTTON */}

      <button
        className="add-btn"
        onClick={handleAdd}
      >
        <MdAdd size={22} />

        <span>
          Add ManPower Type
        </span>
      </button>


      {/* LIST */}

      <div className="manpower-list">

        {manpowerList.length === 0 ? (
          <div className="empty-state">
            No ManPower Types Found
          </div>
        ) : (
          manpowerList.map((item) => (

            <div
              className="manpower-card"
              key={item.id}
            >

              <span className="manpower-name">
                {item.name}
              </span>


              <div className="action-buttons">

                {/* EDIT */}

                <button
                  className="icon-btn edit-btn"
                  onClick={() => handleEdit(item)}
                  title="Edit"
                >
                  <MdEdit size={22} />
                </button>


                {/* DELETE */}

                <button
                  className="icon-btn delete-btn"
                  onClick={() =>
                    handleDelete(item.id)
                  }
                  disabled={
                    deletingId === item.id
                  }
                  title="Delete"
                >
                  {deletingId === item.id
                    ? "..."
                    : <MdDelete size={22} />
                  }
                </button>

              </div>

            </div>
          ))
        )}

      </div>


      {/* MODAL */}

      {modalVisible && (

        <div className="modal-bg">

          <div className="modal-card">

            <button
              className="close-btn"
              onClick={() =>
                setModalVisible(false)
              }
            >
              <MdClose size={22} />
            </button>


            <h2>
              {editId
                ? "Edit ManPower"
                : "Add ManPower"}
            </h2>


            <input
              type="text"
              placeholder="Ex: Mason"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              className="manpower-input"
            />


            <button
              className="save-btn"
              onClick={handleSave}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save"
              }
            </button>


            <button
              className="cancel-btn"
              onClick={() => {
                setModalVisible(false);
                setName("");
                setEditId(null);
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

export default AddManPower;