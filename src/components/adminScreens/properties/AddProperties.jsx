import React, { useEffect, useState } from "react";
import Header from "../adminHeader/AdminHeader";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

import { waitForAuthUser } from "../../utils/authUtils";
import { db } from "../../firebase/firebaseConfig";

import "./AddProperties.css";

const AddProperties = () => {
  const [items, setItems] = useState([]);
  const [images, setImages] = useState([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");

  const [editItem, setEditItem] = useState(null);

  const [editModal, setEditModal] = useState(false);
  const [addModal, setAddModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [search, setSearch] = useState("");

  /* ---------------------------------- */
  /* FETCH DATA */
  /* ---------------------------------- */

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "nearbyProperties"),
      (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        setItems(data);
      }
    );

    return () => unsub();
  }, []);

  /* ---------------------------------- */
  /* SEARCH */
  /* ---------------------------------- */

  const filteredItems = items.filter(
    (item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.location?.toLowerCase().includes(search.toLowerCase())
  );

  /* ---------------------------------- */
  /* IMAGE SELECT */
  /* ---------------------------------- */

  const pickImageFromLibrary = (e) => {
    const selectedFiles = Array.from(e.target.files);

    if (!selectedFiles.length) return;

    const newImages = selectedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);

    // Reset input so the same image can be selected again
    e.target.value = "";
  };

  /* ---------------------------------- */
  /* UPLOAD SINGLE IMAGE */
  /* ---------------------------------- */

  const uploadImageToFirebase = async (image) => {
    const storage = getStorage();

    const filename = `nearbyProperties/${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}-${image.file.name}`;

    const storageRef = ref(storage, filename);

    await uploadBytes(storageRef, image.file);

    return await getDownloadURL(storageRef);
  };

  /* ---------------------------------- */
  /* UPLOAD MULTIPLE IMAGES */
  /* ---------------------------------- */

  const uploadMultipleImages = async () => {
    const uploadedUrls = [];

    for (const image of images) {
      const url = await uploadImageToFirebase(image);
      uploadedUrls.push(url);
    }

    return uploadedUrls;
  };

  /* ---------------------------------- */
  /* ADD PROPERTY */
  /* ---------------------------------- */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !price || !location || !phone || !description) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      let imageUrls = [];

      if (images.length > 0) {
        imageUrls = await uploadMultipleImages();
      }

      const user = await waitForAuthUser();

      if (!user) {
        alert("User not logged in");
        return;
      }

      await addDoc(collection(db, "nearbyProperties"), {
        name,
        location,
        price: Number(price),
        phone,
        description,
        imageUrls,
        available: true,
        userId: user.uid,
        createdAt: new Date(),
      });

      alert("Property added successfully!");

      setName("");
      setLocation("");
      setPrice("");
      setPhone("");
      setDescription("");
      setImages([]);

      setAddModal(false);
    } catch (error) {
      console.log(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------- */
  /* UPDATE PROPERTY */
  /* ---------------------------------- */

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !editItem?.name ||
      !editItem?.price ||
      !editItem?.location
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      let imageUrls = editItem.imageUrls || [];

      if (images.length > 0) {
        const uploadedUrls = await uploadMultipleImages();

        imageUrls = [...imageUrls, ...uploadedUrls];
      }

      await updateDoc(
        doc(db, "nearbyProperties", editItem.id),
        {
          name: editItem.name,
          price: Number(editItem.price),
          location: editItem.location,
          phone: editItem.phone,
          description: editItem.description,
          imageUrls,
          updatedAt: new Date(),
        }
      );

      alert("Property updated successfully!");

      setEditModal(false);
      setEditItem(null);
      setImages([]);
    } catch (error) {
      console.log(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------- */
  /* DELETE */
  /* ---------------------------------- */

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeleteId(item.id);

      await deleteDoc(
        doc(db, "nearbyProperties", item.id)
      );

      alert("Property deleted successfully!");
    } catch (error) {
      console.log(error);
      alert(error.message);
    } finally {
      setDeleteId(null);
    }
  };

  const closeAddModal = () => {
    setAddModal(false);
    setImages([]);
  };

  const closeEditModal = () => {
    setEditModal(false);
    setEditItem(null);
    setImages([]);
  };

  return (
    <div className="properties-container">
      <Header title="Add Properties" />

      <div className="properties-content">

        {/* SEARCH */}

        <div className="search-wrapper">
          <span className="search-icon">🔍</span>

          <input
            type="text"
            placeholder="Search Nearby Properties..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
        </div>

        {/* PROPERTY LIST */}

        <div className="property-list">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div className="property-card" key={item.id}>

                {/* IMAGES */}

                {item.imageUrls?.length > 0 && (
                  <div className="property-images">
                    {item.imageUrls.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt={item.name}
                        className="property-image"
                      />
                    ))}
                  </div>
                )}

                <h3 className="property-name">
                  {item.name}
                </h3>

                <div className="property-price">
                  ₹{item.price}
                </div>

                <p>📍 {item.location}</p>

                <p>📞 {item.phone}</p>

                <p className="property-description">
                  {item.description}
                </p>

                <div className="action-row">
                  <button
                    className="edit-btn"
                    onClick={() => {
                      setEditItem(item);
                      setImages([]);
                      setEditModal(true);
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    disabled={deleteId === item.id}
                    onClick={() => handleDelete(item)}
                  >
                    {deleteId === item.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              No properties found.
            </div>
          )}
        </div>

        {/* ADD BUTTON */}

        <button
          className="fab"
          onClick={() => setAddModal(true)}
        >
          +
        </button>
      </div>

      {/* ================================= */}
      {/* ADD PROPERTY MODAL */}
      {/* ================================= */}

      {addModal && (
        <div className="modal-overlay">
          <div className="modal">

            <div className="modal-header">
              <h2>Add Property</h2>

              <button
                className="close-btn"
                onClick={closeAddModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              {/* IMAGE */}

              <label className="image-box">
                {images.length > 0 ? (
                  <div className="preview-container">
                    {images.map((image, index) => (
                      <img
                        key={index}
                        src={image.preview}
                        alt="preview"
                        className="preview-image"
                      />
                    ))}
                  </div>
                ) : (
                  <span>Click to upload property images</span>
                )}

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={pickImageFromLibrary}
                  hidden
                />
              </label>

              <label>Property Name</label>

              <input
                type="text"
                placeholder="Enter property name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
              />

              <label>Price</label>

              <input
                type="number"
                placeholder="Enter property price"
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value)
                }
              />

              <label>Location</label>

              <input
                type="text"
                placeholder="Enter location"
                value={location}
                onChange={(e) =>
                  setLocation(e.target.value)
                }
              />

              <label>Phone</label>

              <input
                type="tel"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value)
                }
              />

              <label>Description</label>

              <textarea
                placeholder="Enter property description"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
              />

              <button
                type="submit"
                className="submit-btn add-gradient"
                disabled={loading}
              >
                {loading
                  ? "Adding..."
                  : "Add Property"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* EDIT PROPERTY MODAL */}
      {/* ================================= */}

      {editModal && editItem && (
        <div className="modal-overlay">
          <div className="modal">

            <div className="modal-header">
              <h2>Edit Property</h2>

              <button
                className="close-btn"
                onClick={closeEditModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate}>

              {/* EXISTING + NEW IMAGES */}

              <label className="image-box">
                {(editItem.imageUrls?.length > 0 ||
                  images.length > 0) ? (
                  <div className="preview-container">

                    {[
                      ...(editItem.imageUrls || []),
                      ...images.map(
                        (image) => image.preview
                      ),
                    ].map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt="property"
                        className="preview-image"
                      />
                    ))}
                  </div>
                ) : (
                  <span>Click to upload images</span>
                )}

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={pickImageFromLibrary}
                  hidden
                />
              </label>

              <label>Property Name</label>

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

              <label>Location</label>

              <input
                type="text"
                value={editItem.location || ""}
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    location: e.target.value,
                  })
                }
              />

              <label>Phone</label>

              <input
                type="tel"
                value={editItem.phone || ""}
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    phone: e.target.value,
                  })
                }
              />

              <label>Description</label>

              <textarea
                value={editItem.description || ""}
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    description: e.target.value,
                  })
                }
              />

              <button
                type="submit"
                className="submit-btn update-gradient"
                disabled={loading}
              >
                {loading
                  ? "Updating..."
                  : "Update Property"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProperties;