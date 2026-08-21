// Shared auth utilities for React.js
import { getDoc, doc } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

let forceLogoutCallback = () => {};

/**
 * Set the forceLogout callback
 * Usually called from App.jsx
 */
export const setForceLogoutCallback = (callback) => {
  forceLogoutCallback = callback;
};

/**
 * Force logout
 * Can be called from anywhere
 */
export const forceLogout = () => {
  forceLogoutCallback();
};

/**
 * Get user role
 *
 * First checks localStorage cache,
 * then falls back to Firestore.
 *
 * @returns {Promise<string|null>}
 */
export const getUserRole = async () => {
  try {
    // 1. Check localStorage first
    const stored = localStorage.getItem("user");

    if (stored) {
      const parsed = JSON.parse(stored);

      if (parsed?.role) {
        console.log(
          "✅ getUserRole: Using cached role:",
          parsed.role
        );

        return parsed.role;
      }
    }

    // 2. Fallback to Firebase Auth
    const user = auth.currentUser;

    if (!user) {
      console.warn("⚠️ getUserRole: No user found");
      return null;
    }

    // 3. Get user data from Firestore
    const snap = await getDoc(
      doc(db, "users", user.uid)
    );

    if (snap.exists()) {
      const role = snap.data().role;

      console.log(
        "✅ getUserRole: Fetched from Firestore:",
        role
      );

      return role;
    }
  } catch (error) {
    console.error(
      "❌ getUserRole: Error:",
      error
    );
  }

  return null;
};

/**
 * Get complete user data
 *
 * First checks localStorage,
 * then falls back to Firestore.
 *
 * @returns {Promise<object|null>}
 */
export const getUserData = async () => {
  try {
    // 1. Check localStorage
    const stored = localStorage.getItem("user");

    if (stored) {
      const parsed = JSON.parse(stored);

      if (parsed?.userData) {
        console.log(
          "✅ getUserData: Using cached data"
        );

        return parsed.userData;
      }
    }

    // 2. Fallback to Firebase Auth
    const user = auth.currentUser;

    if (!user) {
      console.warn(
        "⚠️ getUserData: No user found"
      );

      return null;
    }

    // 3. Fetch from Firestore
    const snap = await getDoc(
      doc(db, "users", user.uid)
    );

    if (snap.exists()) {
      console.log(
        "✅ getUserData: Fetched from Firestore"
      );

      return snap.data();
    }
  } catch (error) {
    console.error(
      "❌ getUserData: Error:",
      error
    );
  }

  return null;
};

/**
 * Wait for Firebase Auth to initialize
 *
 * @param {number} timeoutMs
 * @param {number} intervalMs
 * @returns {Promise<object|null>}
 */
export const waitForAuthUser = async (
  timeoutMs = 5000,
  intervalMs = 100
) => {
  const start = Date.now();

  // Wait for Firebase Auth
  while (Date.now() - start < timeoutMs) {
    const user = auth.currentUser;

    if (user) {
      return user;
    }

    await new Promise((resolve) =>
      setTimeout(resolve, intervalMs)
    );
  }

  // Fallback to localStorage
  try {
    const stored = localStorage.getItem("user");

    if (stored) {
      const parsed = JSON.parse(stored);

      if (parsed?.uid) {
        return {
          uid: parsed.uid,
          email: parsed.email || null,
          _cached: true,
        };
      }
    }
  } catch (error) {
    console.warn(
      "⚠️ waitForAuthUser: Failed reading cached user",
      error
    );
  }

  return null;
};

/**
 * Get user ID
 *
 * First Firebase Auth,
 * then localStorage.
 *
 * @returns {Promise<string|null>}
 */
export const getUserId = async () => {
  try {
    // 1. Firebase Auth
    const user = auth.currentUser;

    if (user?.uid) {
      return user.uid;
    }

    // 2. localStorage
    const stored = localStorage.getItem("user");

    if (stored) {
      const parsed = JSON.parse(stored);

      return parsed?.uid || null;
    }
  } catch (error) {
    console.error(
      "❌ getUserId: Error:",
      error
    );
  }

  return null;
};