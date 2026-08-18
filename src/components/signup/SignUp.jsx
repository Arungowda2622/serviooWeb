import React, { useState } from "react";
import { auth, db } from "../firebase/firebaseConfig";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { AiOutlineMail, AiOutlineLock, AiOutlineUser, AiOutlineEye, AiOutlineEyeInvisible, AiOutlinePhone } from "react-icons/ai";
import colors from "../theme/colors";
import icon from "../../assets/icon.png"

const SignUp = () => {
  const navigate = useNavigate();

  const [isChecked, setChecked] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const isValidEmail = (email) => {
    const trimmedEmail = email.trim().toLowerCase();
    return /^[a-z0-9._%+-]+@gmail\.com$/.test(trimmedEmail);
  };

  const isValidPhone = (phone) => {
    return /^[0-9]{10}$/.test(phone);
  };

  const validateForm = () => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      alert("Please fill all the fields");
      return false;
    }

    if (!isValidEmail(email)) {
      alert("Only Gmail addresses are allowed");
      return false;
    }

    if (fullName.trim().length < 3) {
      alert("Full name must be at least 3 characters");
      return false;
    }

    if (!isValidPhone(phone)) {
      alert("Phone number must be 10 digits");
      return false;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return false;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return false;
    }

    if (!isChecked) {
      alert("Please accept Terms & Conditions and Privacy Policy");
      return false;
    }

    return true;
  };

  const handleCreateAccount = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );

      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role: "user",
        createdAt: new Date().toISOString(),
      });

      alert("Account created successfully!");
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        alert("Email already exists");
      } else {
        alert(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const openPrivacyPolicy = () => {
    window.open(
      "https://arungowda2622.github.io/privacy-policy/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.main}>

        {/* Header */}
        <div style={styles.header}>
          <img
            src={icon}
            alt="Logo"
            style={styles.logo}
          />

          <h1 style={styles.welcome}>
            Create an account 👋
          </h1>

          <p style={styles.subtitle}>
            Set Up Your Profile
          </p>
        </div>

        {/* Card */}
        <div style={styles.card}>

          {/* Full Name */}
          <div style={styles.inputBox}>
            <AiOutlineUser
              size={20}
              color={colors.textSecondary}
            />

            <input
              type="text"
              placeholder="Enter full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={styles.input}
            />
          </div>

          {/* Email */}
          <div style={styles.inputBox}>
            <AiOutlineMail
              size={20}
              color={colors.textSecondary}
            />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />
          </div>

          {/* Phone Information */}
          <p style={styles.phoneInfo}>
            We use your phone number only to allow delivery
            partners to contact you for order delivery and
            updates. This is required for the app to function.
          </p>

          {/* Phone */}
          <div style={styles.inputBox}>
            <AiOutlinePhone
              size={20}
              color={colors.textSecondary}
            />

            <input
              type="tel"
              placeholder="Phone No (used for delivery)"
              value={phone}
              maxLength={10}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setPhone(value);
              }}
              style={styles.input}
            />
          </div>

          {/* Password */}
          <div style={styles.inputBox}>
            <AiOutlineLock
              size={20}
              color={colors.textSecondary}
            />

            <input
              type={showPass ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />

            <span
              onClick={() => setShowPass(!showPass)}
              style={styles.eyeIcon}
            >
              {showPass ? (
                <AiOutlineEyeInvisible
                  size={20}
                  color={colors.textSecondary}
                />
              ) : (
                <AiOutlineEye
                  size={20}
                  color={colors.textSecondary}
                />
              )}
            </span>
          </div>

          {/* Confirm Password */}
          <div style={styles.inputBox}>
            <AiOutlineLock
              size={20}
              color={colors.textSecondary}
            />

            <input
              type={showConfirmPass ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              style={styles.input}
            />

            <span
              onClick={() =>
                setShowConfirmPass(!showConfirmPass)
              }
              style={styles.eyeIcon}
            >
              {showConfirmPass ? (
                <AiOutlineEyeInvisible
                  size={20}
                  color={colors.textSecondary}
                />
              ) : (
                <AiOutlineEye
                  size={20}
                  color={colors.textSecondary}
                />
              )}
            </span>
          </div>

          {/* Terms */}
          <div style={styles.termsRow}>
            <input
              type="checkbox"
              checked={isChecked}
              onChange={(e) =>
                setChecked(e.target.checked)
              }
              style={styles.checkbox}
            />

            <span style={styles.termsText}>
              I Agree to{" "}

              <span
                style={styles.link}
                onClick={openPrivacyPolicy}
              >
                Terms & Conditions
              </span>

              {" "}and{" "}

              <span
                style={styles.link}
                onClick={openPrivacyPolicy}
              >
                Privacy Policy
              </span>
            </span>
          </div>

          {/* Create Account Button */}
          <button
            onClick={handleCreateAccount}
            disabled={loading}
            style={{
              ...styles.loginBtn,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <span style={styles.loader}>
                Loading...
              </span>
            ) : (
              "Create Account"
            )}
          </button>

          {/* Login */}
          <div style={styles.signupRow}>
            <span style={styles.signupText}>
              Already have an account?
            </span>

            <span
              style={styles.signupLink}
              onClick={() => navigate("/login")}
            >
              Sign In
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SignUp;


/* =========================
   STYLES
========================= */

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background:
      "linear-gradient(135deg, #FFF7ED 0%, #F1F5F9 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    boxSizing: "border-box",
    fontFamily: "Arial, sans-serif",
  },

  main: {
    width: "100%",
    maxWidth: "420px",
    minHeight: "700px",
    backgroundColor: "#FFFFFF",
    borderRadius: "28px",
    overflow: "hidden",
    position: "relative",
    boxShadow:
      "0 20px 50px rgba(0, 0, 0, 0.12)",
  },

  /* Header */
  header: {
    height: "280px",
    background:
      "linear-gradient(135deg, #FF8A00 0%, #FFB347 100%)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: "35px",
    boxSizing: "border-box",
  },

  logo: {
    height: "60px",
    width: "60px",
    borderRadius: "12px",
    marginBottom: "10px",
    objectFit: "cover",
    boxShadow:
      "0 6px 18px rgba(0, 0, 0, 0.15)",
  },

  welcome: {
    color: "#FFFFFF",
    fontSize: "26px",
    fontWeight: "700",
    margin: 0,
    textAlign: "center",
  },

  subtitle: {
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: "6px",
    fontSize: "15px",
    marginBottom: 0,
  },

  /* Form Card */
  card: {
    backgroundColor: "#FFFFFF",
    margin: "-50px 20px 20px",
    padding: "20px",
    borderRadius: "20px",
    position: "relative",
    zIndex: 2,
    boxShadow:
      "0 10px 30px rgba(0, 0, 0, 0.10)",
    boxSizing: "border-box",
  },

  /* Input */
  inputBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    borderRadius: "14px",
    padding: "0 14px",
    marginTop: "15px",
    minHeight: "48px",
    boxSizing: "border-box",
  },

  input: {
    flex: 1,
    height: "48px",
    marginLeft: "10px",
    fontSize: "15px",
    color: "#1E293B",
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
    minWidth: 0,
  },

  eyeIcon: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "8px",
  },

  /* Phone info */
  phoneInfo: {
    color: "#94A3B8",
    fontSize: "12px",
    lineHeight: "18px",
    margin:
      "10px 2px 0",
  },

  /* Terms */
  termsRow: {
    display: "flex",
    alignItems: "flex-start",
    marginTop: "15px",
  },

  checkbox: {
    width: "16px",
    height: "16px",
    marginTop: "2px",
    accentColor: "#F97316",
    cursor: "pointer",
    flexShrink: 0,
  },

  termsText: {
    marginLeft: "10px",
    color: "#64748B",
    fontSize: "14px",
    lineHeight: "20px",
  },

  link: {
    color: "#F97316",
    fontWeight: "500",
    cursor: "pointer",
  },

  /* Button */
  loginBtn: {
    background:
      "linear-gradient(135deg, #F97316, #FB923C)",
    padding: "15px 0",
    borderRadius: "16px",
    width: "100%",
    marginTop: "25px",
    border: "none",
    color: "#FFFFFF",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow:
      "0 6px 15px rgba(249, 115, 22, 0.25)",
  },

  loader: {
    display: "inline-block",
  },

  /* Sign In */
  signupRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "20px",
    paddingBottom: "5px",
  },

  signupText: {
    fontSize: "14px",
    color: "#1E293B",
  },

  signupLink: {
    color: "#F97316",
    fontSize: "14px",
    fontWeight: "600",
    marginLeft: "6px",
    cursor: "pointer",
  },
};