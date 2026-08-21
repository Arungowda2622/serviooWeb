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
  deleteObject,
} from "firebase/storage";
import { db } from "../../firebase/firebaseConfig";
import { waitForAuthUser } from "../../utils/authUtils";
import "./AddHome.css";

const AddHome = () => {
  const [items, setItems] = useState([]);
  const [images, setImages] = useState([]);

  const [name, setName] = useState("");
  const [rent, setRent] = useState("");
  const [location, setLocation] = useState("");
  const [bhk, setBhk] = useState("");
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
    const unsub = onSnapshot(collection(db, "homeRent"), (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setItems(data);
    });

    return () => unsub();
  }, []);

  /* ---------------------------------- */
  /* DELETE PROPERTY */
  /* ---------------------------------- */

  const handleDelete = async (item) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    try {
      setDeleteId(item.id);

      if (item.imageUrls && item.imageUrls.length > 0) {
        const storage = getStorage();

        for (const imageUrl of item.imageUrls) {
          try {
            const imageRef = ref(storage, imageUrl);
            await deleteObject(imageRef);
          } catch (error) {
            console.log("Image delete error:", error);
          }
        }
      }

      await deleteDoc(doc(db, "homeRent", item.id));
    } catch (error) {
      console.log(error);
      alert("Something went wrong");
    } finally {
      setDeleteId(null);
    }
  };

  /* ---------------------------------- */
  /* IMAGE PICKER */
  /* ---------------------------------- */

  const pickImageFromLibrary = (e) => {
    const files = Array.from(e.target.files);

    if (!files.length) return;

    const imageUrls = files.map((file) => URL.createObjectURL(file));

    setImages((prev) => [...prev, ...imageUrls]);
  };

  /* ---------------------------------- */
  /* UPLOAD IMAGE */
  /* ---------------------------------- */

  const uploadImageToFirebase = async (imageUrl) => {
    const storage = getStorage();

    const response = await fetch(imageUrl);
    const blob = await response.blob();

    const filename = `homeRent/${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.jpg`;

    const storageRef = ref(storage, filename);

    await uploadBytes(storageRef, blob);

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

    if (!name || !rent || !location || !bhk || !phone) {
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

      await addDoc(collection(db, "homeRent"), {
        name,
        rent: Number(rent),
        location,
        bhk,
        phone,
        description,
        imageUrls,
        available: true,
        userId: user.uid,
        createdAt: new Date(),
      });

      alert("Property added successfully!");

      setName("");
      setRent("");
      setLocation("");
      setBhk("");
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
      !editItem?.rent ||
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

      await updateDoc(doc(db, "homeRent", editItem.id), {
        name: editItem.name,
        rent: Number(editItem.rent),
        location: editItem.location,
        bhk: editItem.bhk,
        phone: editItem.phone,
        description: editItem.description,
        imageUrls,
        updatedAt: new Date(),
      });

      alert("Property updated successfully!");

      setEditModal(false);
      setEditItem(null);
      setImages([]);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------- */
  /* SEARCH FILTER */
  /* ---------------------------------- */

  const filteredItems = items.filter(
    (item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.location?.toLowerCase().includes(search.toLowerCase())
  );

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
    <div className="home-container">
      <Header title="Home Rent" />

      {/* ADD BUTTON */}

      <div className="top-section">
        <button
          className="add-btn"
          onClick={() => setAddModal(true)}
        >
          +
        </button>
      </div>

      {/* SEARCH */}

      <div className="search-box">
        <span className="search-icon">⌕</span>

        <input
          type="text"
          placeholder="Search property..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <p className="total-text">
        Total Properties: {filteredItems.length}
      </p>

      {/* PROPERTY LIST */}

      <div className="property-list">
        {filteredItems.length === 0 ? (
          <div className="empty-state">
            No properties found.
          </div>
        ) : (
          filteredItems.map((item) => (
            <div className="property-card" key={item.id}>
              {/* IMAGES */}

              {item.imageUrls?.length > 0 && (
                <div className="property-images">
                  {item.imageUrls.map((img, index) => (
                    <img
                      key={index}
                      src={img}
                      alt={`${item.name}-${index}`}
                      className="property-image"
                    />
                  ))}
                </div>
              )}

              <h3>{item.name}</h3>

              <h4>₹{item.rent} / month</h4>

              <p>📍 {item.location}</p>

              <p>🏠 {item.bhk} BHK</p>

              <p>📞 {item.phone}</p>

              <p className="description">
                {item.description}
              </p>

              <div className="button-row">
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
        )}
      </div>

      {/* ================================= */}
      {/* ADD PROPERTY MODAL */}
      {/* ================================= */}

      {addModal && (
        <div className="modal-overlay">
          <div className="modal-content">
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

              <label className="image-upload-box">
                {images.length > 0 ? (
                  <div className="preview-container">
                    {images.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt="preview"
                        className="preview-image"
                      />
                    ))}
                  </div>
                ) : (
                  <span>
                    Click to upload property images
                  </span>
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
                onChange={(e) => setName(e.target.value)}
              />

              <label>Monthly Rent</label>

              <input
                type="number"
                placeholder="Enter rent"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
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

              <label>BHK</label>

              <input
                type="text"
                placeholder="2 BHK"
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
              />

              <label>Phone</label>

              <input
                type="tel"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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
                className="submit-btn add-property-btn"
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
          <div className="modal-content">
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

              <label className="image-upload-box">
                {(editItem.imageUrls?.length > 0 ||
                  images.length > 0) ? (
                  <div className="preview-container">
                    {[
                      ...(editItem.imageUrls || []),
                      ...images,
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

              <label>Monthly Rent</label>

              <input
                type="number"
                value={editItem.rent || ""}
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    rent: e.target.value,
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

              <label>BHK</label>

              <input
                type="text"
                value={editItem.bhk || ""}
                onChange={(e) =>
                  setEditItem({
                    ...editItem,
                    bhk: e.target.value,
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
                className="submit-btn update-property-btn"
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

export default AddHome;