import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaImage,
} from "react-icons/fa";

import Header from "../adminHeader/AdminHeader";
import { db } from "../../firebase/firebaseConfig";
import { waitForAuthUser } from "../../utils/authUtils";

import "./AddConstruction.css";

const AddConstruction = () => {
  const [items, setItems] = useState([]);

  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [kg, setKg] = useState("");
  const [description, setDescription] = useState("");

  const [editItem, setEditItem] = useState(null);

  const [editModal, setEditModal] = useState(false);
  const [addModal, setAddModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [search, setSearch] = useState("");

  /* =========================================
     FETCH CONSTRUCTION ITEMS
  ========================================= */

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "constructions"),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setItems(data);
      },
      (error) => {
        console.error("Error fetching construction items:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  /* =========================================
     IMAGE SELECT
  ========================================= */

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImageFile(file);

    const imageUrl = URL.createObjectURL(file);

    setImage(imageUrl);
  };

  /* =========================================
     UPLOAD IMAGE TO FIREBASE
  ========================================= */

  const uploadImageToFirebase = async (file) => {
    if (!file) return "";

    const storage = getStorage(
      undefined,
      "gs://localservicebox.firebasestorage.app"
    );

    const filename = `products/${Date.now()}_${file.name}`;

    const storageRef = ref(storage, filename);

    await uploadBytes(storageRef, file);

    const downloadUrl = await getDownloadURL(storageRef);

    return downloadUrl;
  };

  /* =========================================
     DELETE ITEM
  ========================================= */

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`
    );

    if (!confirmed) return;

    setDeleteId(item.id);

    try {
      if (item.imageUrl) {
        try {
          const storage = getStorage(
            undefined,
            "gs://localservicebox.firebasestorage.app"
          );

          const imageRef = ref(storage, item.imageUrl);

          await deleteObject(imageRef);
        } catch (error) {
          console.log("Image delete error:", error);
        }
      }

      await deleteDoc(doc(db, "constructions", item.id));
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setDeleteId(null);
    }
  };

  /* =========================================
     ADD ITEM
  ========================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !price || !kg) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      let imageUrl = "";

      if (imageFile) {
        imageUrl = await uploadImageToFirebase(imageFile);
      }

      const user = await waitForAuthUser();

      if (!user) {
        alert("User not logged in");
        return;
      }

      await addDoc(collection(db, "constructions"), {
        name,
        price: Number(price),
        kg: Number(kg),
        description,
        imageUrl,
        userId: user.uid,
        createdAt: new Date(),
      });

      alert("Construction item added successfully!");

      resetForm();

      setAddModal(false);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     UPDATE ITEM
  ========================================= */

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !editItem?.name ||
      !editItem?.price ||
      !editItem?.kg
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      let imageUrl = editItem.imageUrl || "";

      if (imageFile) {
        imageUrl = await uploadImageToFirebase(imageFile);
      }

      await updateDoc(
        doc(db, "constructions", editItem.id),
        {
          name: editItem.name,
          price: Number(editItem.price),
          kg: Number(editItem.kg),
          description: editItem.description || "",
          imageUrl,
          updatedAt: new Date(),
        }
      );

      alert("Item updated successfully!");

      setEditModal(false);
      setEditItem(null);

      setImage(null);
      setImageFile(null);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     RESET FORM
  ========================================= */

  const resetForm = () => {
    setName("");
    setPrice("");
    setKg("");
    setDescription("");
    setImage(null);
    setImageFile(null);
  };

  /* =========================================
     OPEN ADD MODAL
  ========================================= */

  const openAddModal = () => {
    resetForm();
    setAddModal(true);
  };

  /* =========================================
     OPEN EDIT MODAL
  ========================================= */

  const openEditModal = (item) => {
    setEditItem({ ...item });

    setImage(null);
    setImageFile(null);

    setEditModal(true);
  };

  /* =========================================
     SEARCH FILTER
  ========================================= */

  const filteredItems = items.filter((item) =>
    item.name
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="construction-page">
      <Header title="Add Construction" />

      {/* TOP ACTION SECTION */}

      <div className="construction-top">
        <div className="search-box">
          <FaSearch />

          <input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="add-btn"
          onClick={openAddModal}
        >
          <FaPlus />
          Add Construction
        </button>
      </div>

      {/* TOTAL */}

      <div className="total-items">
        Total Items: {filteredItems.length}
      </div>

      {/* ITEMS */}

      <div className="construction-grid">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div
              className="construction-card"
              key={item.id}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="construction-image"
                />
              ) : (
                <div className="no-image">
                  <FaImage size={35} />
                  <span>No Image</span>
                </div>
              )}

              <div className="construction-content">
                <h3>{item.name}</h3>

                <p className="price">
                  ₹ {item.price}
                </p>

                <p>
                  <strong>Weight:</strong> {item.kg} KG
                </p>

                <p className="description">
                  {item.description || "No description"}
                </p>

                <div className="card-actions">
                  <button
                    className="edit-btn"
                    onClick={() =>
                      openEditModal(item)
                    }
                  >
                    <FaEdit />
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    disabled={deleteId === item.id}
                    onClick={() =>
                      handleDelete(item)
                    }
                  >
                    <FaTrash />

                    {deleteId === item.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            No construction items found
          </div>
        )}
      </div>

      {/* ================= ADD MODAL ================= */}

      {addModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add Construction</h2>

              <button
                className="close-btn"
                onClick={() =>
                  setAddModal(false)
                }
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* IMAGE */}

              <div className="image-upload">
                {image ? (
                  <img
                    src={image}
                    alt="Preview"
                  />
                ) : (
                  <div className="image-placeholder">
                    <FaImage size={35} />
                    <span>Select Image</span>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </div>

              {/* NAME */}

              <label>Item Name</label>

              <input
                type="text"
                placeholder="Enter item name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
              />

              {/* PRICE + KG */}

              <div className="two-columns">
                <div>
                  <label>Price (₹)</label>

                  <input
                    type="number"
                    value={price}
                    onChange={(e) =>
                      setPrice(e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Weight (KG)</label>

                  <input
                    type="number"
                    value={kg}
                    onChange={(e) =>
                      setKg(e.target.value)
                    }
                  />
                </div>
              </div>

              {/* DESCRIPTION */}

              <label>Description</label>

              <textarea
                rows="5"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
              />

              <button
                type="submit"
                className="save-btn"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : "Add Item"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT MODAL ================= */}

      {editModal && editItem && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Edit Construction</h2>

              <button
                className="close-btn"
                onClick={() =>
                  setEditModal(false)
                }
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              {/* IMAGE */}

              <div className="image-upload">
                {image ||
                editItem.imageUrl ? (
                  <img
                    src={
                      image ||
                      editItem.imageUrl
                    }
                    alt="Preview"
                  />
                ) : (
                  <div className="image-placeholder">
                    <FaImage size={35} />
                    <span>No Image</span>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </div>

              {/* NAME */}

              <label>Item Name</label>

              <input
                type="text"
                value={editItem.name || ""}
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    name: e.target.value,
                  })
                }
              />

              {/* PRICE + KG */}

              <div className="two-columns">
                <div>
                  <label>Price</label>

                  <input
                    type="number"
                    value={editItem.price || ""}
                    onChange={(e) =>
                      setEditItem({
                        ...editItem,
                        price: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label>Weight (KG)</label>

                  <input
                    type="number"
                    value={editItem.kg || ""}
                    onChange={(e) =>
                      setEditItem({
                        ...editItem,
                        kg: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* DESCRIPTION */}

              <label>Description</label>

              <textarea
                rows="5"
                value={
                  editItem.description || ""
                }
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    description: e.target.value,
                  })
                }
              />

              <button
                type="submit"
                className="update-btn"
                disabled={loading}
              >
                {loading
                  ? "Updating..."
                  : "Update Item"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddConstruction;