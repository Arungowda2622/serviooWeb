import React, { useState } from "react";
import { auth, db } from "../firebase/firebaseConfig";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { AiOutlineMail, AiOutlineEye, AiOutlineEyeInvisible, AiOutlineLock } from "react-icons/ai";
import colors from "../theme/colors";
import icon from "../../assets/icon.png"

const getAuthErrorMessage = (error) => {
  switch (error.code) {
    case "auth/user-not-found":
      return "No account found with this email.";
    case "auth/wrong-password":
      return "Incorrect password.";
    case "auth/invalid-email":
      return "Invalid email address.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    case "auth/network-request-failed":
      return "No internet connection.";
    default:
      return "Login failed. Please try again.";
  }
};

const Login = () => {
  const navigate = useNavigate();

  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isShowForgotPass, setIsShowForgotPass] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const isValidGmail = (email) => /^[a-z0-9._%+-]+@gmail\.com$/.test(email.trim().toLowerCase());

  /* 🔹 LOGIN */
  const handleLogin = async () => {
  if (!mail || !password) {
    alert("Please enter email and password");
    return;
  }

  setLoading(true);

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      mail.trim().toLowerCase(),
      password
    );

    const user = userCredential.user;

    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      alert("User profile not found");
      return;
    }

    const data = userSnap.data();

    console.log("Logged in user:", data);

    if (data.role === "driver") {
      navigate("/driver");
    } else {
      navigate("/");
    }

  } catch (error) {
    console.error("Login error:", error);
    alert(getAuthErrorMessage(error));
  } finally {
    setLoading(false);
  }
};

  /* 🔹 RESET PASSWORD */
  const handleSendResetEmail = async () => {
    if (!resetEmail) {
      alert("Please enter your email address.");
      return;
    }

    if (!isValidGmail(resetEmail)) {
      alert("Please enter a valid Gmail address.");
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim().toLowerCase());
      alert("Password reset link sent to your Gmail.");
      setIsShowForgotPass(false);
      setResetEmail("");
    } catch (error) {
      alert(getAuthErrorMessage(error));
    } finally {
      setResetLoading(false);
    }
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

        <h1 style={styles.welcome}>Welcome Back 👋</h1>

        <p style={styles.subtitle}>Login to continue</p>
      </div>

      {/* Login Card */}
      <div style={styles.card}>
        {/* Email */}
        <div style={styles.inputBox}>
          <AiOutlineMail size={20} color={colors.textSecondary} />

          <input
            type="email"
            placeholder="Gmail address"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
            style={styles.input}
          />
        </div>

        {/* Password */}
        <div style={styles.inputBox}>
          <AiOutlineLock size={20} color={colors.textSecondary} />

          <input
            type={showPass ? "text" : "password"}
            placeholder="Password"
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

        {/* Forgot Password */}
        <p
          style={styles.forgot}
          onClick={() => setIsShowForgotPass(true)}
        >
          Forgot password?
        </p>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          style={styles.loginBtn}
          disabled={loading}
        >
          {loading ? "Loading..." : "Login"}
        </button>

        {/* Signup */}
        <div style={styles.signupRow}>
          <p style={styles.signupText}>
            Don’t have an account?
          </p>

          <p
            style={styles.signupLink}
            onClick={() => navigate("/signup")}
          >
            Sign Up
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isShowForgotPass && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h2 style={styles.modalTitle}>
              Reset Password
            </h2>

            <p style={styles.modalSubtitle}>
              Enter your registered Gmail
            </p>

            <div style={styles.inputBox}>
              <AiOutlineMail
                size={20}
                color={colors.textSecondary}
              />

              <input
                type="email"
                placeholder="Gmail address"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                style={styles.input}
              />
            </div>

            <button
              onClick={handleSendResetEmail}
              style={styles.loginBtn}
            >
              {resetLoading
                ? "Loading..."
                : "Send Reset Link"}
            </button>

            <p
              style={styles.cancel}
              onClick={() => setIsShowForgotPass(false)}
            >
              Cancel
            </p>
          </div>
        </div>
      )}
    </div>
  </div>
);
};

export default Login;

/* 🎨 STYLES */
const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "linear-gradient(135deg, #FFF7ED 0%, #F1F5F9 100%)",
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
    minHeight: "650px",
    backgroundColor: "#FFFFFF",
    borderRadius: "28px",
    overflow: "hidden",
    position: "relative",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.12)",
  },

  header: {
    height: "280px",
    background: "linear-gradient(135deg, #FF8A00 0%, #FFB347 100%)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: "35px",
  },

  logo: {
    height: "70px",
    width: "70px",
    borderRadius: "18px",
    marginBottom: "14px",
    objectFit: "cover",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.15)",
  },

  welcome: {
    color: "#FFFFFF",
    fontSize: "28px",
    fontWeight: "700",
    margin: 0,
  },

  subtitle: {
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: "8px",
    fontSize: "15px",
  },

  card: {
    backgroundColor: "#FFFFFF",
    margin: "-45px 20px 20px",
    padding: "25px",
    borderRadius: "22px",
    position: "relative",
    zIndex: 2,
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.10)",
  },

  inputBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    borderRadius: "14px",
    padding: "0 14px",
    marginTop: "15px",
  },

  input: {
    flex: 1,
    height: "48px",
    marginLeft: "10px",
    fontSize: "15px",
    color: "#1E293B",
    border: "none",
    outline: "none",
    background: "transparent",
  },

  eyeIcon: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },

  forgot: {
    color: "#F97316",
    fontSize: "13px",
    fontWeight: "500",
    marginTop: "14px",
    textAlign: "right",
    cursor: "pointer",
  },

  loginBtn: {
    background: "linear-gradient(135deg, #F97316, #FB923C)",
    padding: "14px 0",
    borderRadius: "14px",
    width: "100%",
    marginTop: "22px",
    border: "none",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 6px 15px rgba(249, 115, 22, 0.25)",
  },

  signupRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "22px",
  },

  signupText: {
    fontSize: "14px",
    color: "#64748B",
    margin: 0,
  },

  signupLink: {
    color: "#F97316",
    fontSize: "14px",
    fontWeight: "600",
    margin: "0 0 0 5px",
    cursor: "pointer",
  },

  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    boxSizing: "border-box",
    zIndex: 100,
  },

  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    padding: "25px",
    width: "100%",
    maxWidth: "350px",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
  },

  modalTitle: {
    fontSize: "21px",
    fontWeight: "700",
    color: "#1E293B",
    margin: 0,
  },

  modalSubtitle: {
    marginTop: "7px",
    color: "#64748B",
    fontSize: "14px",
  },

  cancel: {
    marginTop: "18px",
    textAlign: "center",
    color: "#64748B",
    cursor: "pointer",
    fontWeight: "500",
  },
};
