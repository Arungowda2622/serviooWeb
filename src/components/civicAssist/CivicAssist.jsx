import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaTimesCircle,
  FaShieldAlt,
  FaUser,
  FaPhone,
  FaMapMarkerAlt,
  FaAlignLeft,
  FaWhatsapp,
  FaArrowLeft,
} from "react-icons/fa";

import {
  addDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase/firebaseConfig";

const CivicAssist = () => {
  const navigate = useNavigate();

  // ================= STATES =================

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [civicType, setCivicType] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");

  const [civicData, setCivicData] = useState([]);
  const [filteredCivicData, setFilteredCivicData] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ================= FETCH CIVIC TYPES =================

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "civic_assist"),
      (snapshot) => {
        const list = [];

        snapshot.forEach((doc) => {
          list.push({
            id: doc.id,
            label: doc.data().name,
            value: doc.data().name,
          });
        });

        setCivicData(list);
        setFilteredCivicData(list);
        setLoading(false);
      },
      (error) => {
        console.log("Firestore Error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ================= SEARCH =================

  const handleSearch = (text) => {
    setSearchText(text);

    if (!text.trim()) {
      setFilteredCivicData(civicData);
      return;
    }

    const filtered = civicData.filter((item) =>
      item.label.toLowerCase().includes(text.toLowerCase())
    );

    setFilteredCivicData(filtered);
  };

  // ================= SELECT SERVICE =================

  const handleSelectService = (value) => {
    setCivicType(value);
  };

  // ================= BACK =================

  const handleBack = () => {
    setCivicType("");
    setSearchText("");
    setFilteredCivicData(civicData);
  };

  // ================= SUBMIT =================

  const submitForm = async () => {
    if (isSubmitting) return;

    if (
      !name.trim() ||
      !phoneNumber.trim() ||
      !civicType ||
      !description.trim() ||
      !address.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      // ================= GET AUTH USER =================
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user || !user.uid) {
        alert("Unable to get your account. Please login and try again.");
        setIsSubmitting(false);
        return;
      }

      // ================= SAVE TO FIRESTORE =================

      await addDoc(collection(db, "civicBookings"), {
        userId: user.uid,

        name: name.trim(),

        phoneNumber: phoneNumber.trim(),

        civicType: civicType,

        description: description.trim(),

        address: address.trim(),

        status: "pending",

        submittedVia: "whatsapp",

        createdAt: serverTimestamp(),
      });

      // ================= WHATSAPP =================

      const whatsappNumber = "916362775151";

      const message = `
🏛️ *Civic Assist Request*

👤 Name: ${name}
📞 Phone: ${phoneNumber}
📌 Service: ${civicType}
📍 Address: ${address}

📝 Description:
${description}
`;

      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        message
      )}`;

      // Open WhatsApp
      window.open(url, "_blank");

      // Optional: clear form
      setName("");
      setPhoneNumber("");
      setDescription("");
      setAddress("");
    } catch (error) {
      console.log("Civic Assist booking error:", error);

      alert("Unable to save your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="civic-page">
        <div className="civic-loader">
          <div className="spinner"></div>
          <p>Loading civic services...</p>
        </div>
      </div>
    );
  }

  // ================= MAIN UI =================

  return (
    <div className="civic-page">

      <div className="civic-header">
        <button
          className="header-back-btn"
          onClick={() => navigate(-1)}
        >
          <FaArrowLeft />
        </button>

        <h2>Civic Assist</h2>
      </div>


      {!civicType && (
        <div className="service-section">

          <div className="service-heading">
            <span>CIVIC SERVICES</span>

            <h1>
              Civic <strong>Assist</strong>
            </h1>

            <p>
              Select the civic service you need assistance with
            </p>
          </div>

          {/* SEARCH */}

          <div className="search-container">
            <FaSearch className="search-icon" />

            <input
              type="text"
              placeholder="Search civic service..."
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
            />

            {searchText.length > 0 && (
              <button
                className="clear-search"
                onClick={() => {
                  setSearchText("");
                  setFilteredCivicData(civicData);
                }}
              >
                <FaTimesCircle />
              </button>
            )}
          </div>


          <div className="service-list">
            {filteredCivicData.length > 0 ? (
              filteredCivicData.map((item) => (
                <button
                  key={item.id || item.value}
                  className="service-card"
                  onClick={() => handleSelectService(item.value)}
                >
                  <div className="service-icon">
                    <FaShieldAlt />
                  </div>

                  <span>{item.label}</span>

                  <span className="service-arrow">
                    →
                  </span>
                </button>
              ))
            ) : (
              <p className="empty-text">
                No civic services found
              </p>
            )}
          </div>
        </div>
      )}


      {civicType && (
        <div className="form-section">

          {/* BACK */}

          <button
            className="back-services"
            onClick={handleBack}
          >
            <FaArrowLeft />
            Back to Services
          </button>

          {/* FORM CARD */}

          <div className="form-card">

            <div className="form-heading">
              <div className="form-icon">
                <FaShieldAlt />
              </div>

              <h2>Civic Assist Details</h2>

              <p>
                Please provide your details and describe your issue.
              </p>
            </div>

            {/* NAME */}

            <Input
              icon={<FaUser />}
              placeholder="Your Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            {/* PHONE */}

            <Input
              icon={<FaPhone />}
              placeholder="Contact Number *"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />

            {/* CIVIC TYPE */}

            <Input
              icon={<FaShieldAlt />}
              value={civicType}
              readOnly
            />

            {/* ADDRESS */}

            <Input
              icon={<FaMapMarkerAlt />}
              placeholder="Address *"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              textarea
            />

            {/* DESCRIPTION */}

            <Input
              icon={<FaAlignLeft />}
              placeholder="Describe your issue *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              textarea
              large
            />

            {/* SUBMIT */}

            <button
              className="submit-btn"
              onClick={submitForm}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="small-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <FaWhatsapp />
                  Send via WhatsApp
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ================= CSS ================= */}

      <style>{`

        * {
          box-sizing: border-box;
        }

        .civic-page {
          min-height: 100vh;
          background: #f4f6f8;
          color: #111827;
          padding-bottom: 40px;
        }

        /* ================= HEADER ================= */

        .civic-header {
          height: 64px;
          background: #ffffff;
          border-bottom: 1px solid #e5e7eb;

          display: flex;
          align-items: center;

          padding: 0 20px;

          position: sticky;
          top: 0;
          z-index: 10;

          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        .civic-header h2 {
          margin: 0;
          margin-left: 15px;

          font-size: 20px;
          font-weight: 700;
        }

        .header-back-btn {
          border: none;
          background: transparent;

          width: 40px;
          height: 40px;

          border-radius: 50%;

          display: flex;
          align-items: center;
          justify-content: center;

          color: #007aff;

          cursor: pointer;

          font-size: 18px;
        }

        .header-back-btn:hover {
          background: #f0f7ff;
        }

        /* ================= SERVICE SECTION ================= */

        .service-section {
          width: 100%;
          max-width: 850px;

          margin: 0 auto;

          padding: 40px 20px;
        }

        .service-heading {
          text-align: center;
          margin-bottom: 30px;
        }

        .service-heading span {
          font-size: 12px;
          font-weight: 800;

          letter-spacing: 3px;

          color: #64748b;
        }

        .service-heading h1 {
          margin: 8px 0;

          font-size: 38px;
          font-weight: 900;
        }

        .service-heading h1 strong {
          color: #007aff;
        }

        .service-heading p {
          margin: 0;

          color: #64748b;

          font-size: 15px;
        }

        /* ================= SEARCH ================= */

        .search-container {
          width: 100%;

          display: flex;
          align-items: center;

          background: white;

          border: 1px solid #ddd;

          border-radius: 12px;

          padding: 0 14px;

          height: 52px;

          margin-bottom: 20px;

          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        .search-icon {
          color: #666;
          margin-right: 10px;
        }

        .search-container input {
          flex: 1;

          border: none;
          outline: none;

          font-size: 15px;

          color: #111827;

          background: transparent;
        }

        .search-container input::placeholder {
          color: #999;
        }

        .clear-search {
          border: none;
          background: transparent;

          color: #999;

          cursor: pointer;

          font-size: 18px;

          display: flex;
          align-items: center;
        }

        /* ================= SERVICE LIST ================= */

        .service-list {
          display: flex;
          flex-direction: column;

          gap: 12px;
        }

        .service-card {
          width: 100%;

          border: none;

          background: white;

          padding: 18px;

          border-radius: 14px;

          display: flex;
          align-items: center;

          text-align: left;

          cursor: pointer;

          box-shadow: 0 3px 10px rgba(0,0,0,0.08);

          transition: all 0.2s ease;
        }

        .service-card:hover {
          transform: translateY(-2px);

          box-shadow: 0 8px 20px rgba(0,0,0,0.12);
        }

        .service-icon {
          width: 48px;
          height: 48px;

          border-radius: 12px;

          background: #eef6ff;

          display: flex;
          align-items: center;
          justify-content: center;

          color: #007aff;

          font-size: 22px;

          flex-shrink: 0;
        }

        .service-card > span:nth-child(2) {
          margin-left: 14px;

          font-size: 16px;

          font-weight: 600;

          color: #111827;
        }

        .service-arrow {
          margin-left: auto;

          font-size: 22px;

          color: #007aff;
        }

        .empty-text {
          text-align: center;

          margin-top: 40px;

          color: #666;

          font-size: 16px;
        }

        /* ================= FORM ================= */

        .form-section {
          width: 100%;
          max-width: 650px;

          margin: 0 auto;

          padding: 25px 20px;
        }

        .back-services {
          border: none;
          background: transparent;

          color: #007aff;

          font-size: 15px;

          font-weight: 600;

          display: flex;
          align-items: center;

          gap: 8px;

          cursor: pointer;

          margin-bottom: 18px;

          padding: 5px 0;
        }

        .form-card {
          background: #fff;

          border-radius: 16px;

          padding: 25px;

          box-shadow: 0 5px 20px rgba(0,0,0,0.08);
        }

        .form-heading {
          text-align: center;

          margin-bottom: 25px;
        }

        .form-icon {
          width: 58px;
          height: 58px;

          border-radius: 16px;

          margin: 0 auto 12px;

          background: #eef6ff;

          color: #007aff;

          display: flex;
          align-items: center;
          justify-content: center;

          font-size: 25px;
        }

        .form-heading h2 {
          margin: 0 0 6px;

          font-size: 21px;
        }

        .form-heading p {
          margin: 0;

          color: #64748b;

          font-size: 13px;
        }

        /* ================= INPUT ================= */

        .input-container {
          width: 100%;

          display: flex;
          align-items: flex-start;

          background: #fafafa;

          border: 1px solid #ddd;

          border-radius: 10px;

          padding: 13px;

          margin-bottom: 13px;

          min-height: 50px;
        }

        .input-container > svg {
          color: #666;

          margin-top: 3px;

          flex-shrink: 0;
        }

        .input-container input,
        .input-container textarea {
          width: 100%;

          margin-left: 10px;

          border: none;

          outline: none;

          background: transparent;

          color: #111827;

          font-family: inherit;

          font-size: 14px;

          resize: vertical;
        }

        .input-container textarea {
          min-height: 70px;
        }

        .input-container.large textarea {
          min-height: 100px;
        }

        .input-container input::placeholder,
        .input-container textarea::placeholder {
          color: #999;
        }

        /* ================= SUBMIT ================= */

        .submit-btn {
          width: 100%;

          border: none;

          background: #25d366;

          color: white;

          padding: 15px;

          border-radius: 12px;

          display: flex;
          align-items: center;
          justify-content: center;

          gap: 9px;

          font-size: 16px;

          font-weight: 700;

          cursor: pointer;

          margin-top: 10px;

          transition: all 0.2s ease;
        }

        .submit-btn:hover:not(:disabled) {
          background: #20bd5a;

          transform: translateY(-1px);
        }

        .submit-btn:disabled {
          opacity: 0.7;

          cursor: not-allowed;
        }

        /* ================= LOADER ================= */

        .civic-loader {
          min-height: 100vh;

          display: flex;
          flex-direction: column;

          align-items: center;
          justify-content: center;
        }

        .civic-loader p {
          color: #666;

          margin-top: 12px;

          font-size: 16px;
        }

        .spinner,
        .small-spinner {
          border: 3px solid rgba(0,0,0,0.15);

          border-top-color: #007aff;

          border-radius: 50%;

          animation: spin 0.8s linear infinite;
        }

        .spinner {
          width: 40px;
          height: 40px;
        }

        .small-spinner {
          width: 18px;
          height: 18px;

          border-color: rgba(255,255,255,0.4);

          border-top-color: white;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* ================= MOBILE ================= */

        @media (max-width: 768px) {

          .civic-header {
            height: 58px;

            padding: 0 14px;
          }

          .civic-header h2 {
            font-size: 18px;
          }

          .service-section {
            padding: 28px 14px;
          }

          .service-heading {
            margin-bottom: 24px;
          }

          .service-heading h1 {
            font-size: 32px;
          }

          .service-heading p {
            font-size: 13px;
          }

          .search-container {
            height: 48px;
          }

          .service-card {
            padding: 15px;
          }

          .service-icon {
            width: 44px;
            height: 44px;

            font-size: 20px;
          }

          .form-section {
            padding: 20px 14px;
          }

          .form-card {
            padding: 18px;
            border-radius: 14px;
          }

          .form-heading h2 {
            font-size: 19px;
          }

        }

        @media (max-width: 480px) {

          .service-heading span {
            font-size: 10px;

            letter-spacing: 2px;
          }

          .service-heading h1 {
            font-size: 28px;
          }

          .service-heading p {
            font-size: 12px;
          }

          .form-card {
            padding: 16px;
          }

          .submit-btn {
            font-size: 14px;

            padding: 14px;
          }

        }

      `}</style>
    </div>
  );
};

// ================= REUSABLE INPUT =================

const Input = ({
  icon,
  placeholder,
  value,
  onChange,
  type = "text",
  readOnly = false,
  textarea = false,
  large = false,
}) => {
  return (
    <div className={`input-container ${large ? "large" : ""}`}>
      {icon}

      {textarea ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
        />
      )}
    </div>
  );
};

export default CivicAssist;
