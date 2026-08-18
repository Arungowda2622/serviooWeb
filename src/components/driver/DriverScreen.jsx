import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase/firebaseConfig";
import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
  getDoc,
} from "firebase/firestore";

import { forceLogout } from '../utils/authUtils';

export default function DriverScreen() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeTab, setActiveTab] = useState("waiting");
  const [waitingBookings, setWaitingBookings] = useState([]);
  const [waitingBoxBookings, setWaitingBoxBookings] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedBookingId, setSelectedBookingId] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // AUTH STATE LISTENER
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // LOGOUT HANDLER
  const handleLogout = async () => {
    try {
      await auth.signOut();
      if (typeof forceLogout === "function") {
        forceLogout();
      }
      console.log("Driver logout completed");
    } catch (err) {
      console.warn("Logout error:", err);
      alert("Failed to logout.");
    }
  };

  // FETCH BOOKINGS
  useEffect(() => {
    if (!authReady || !user) return;

    const waitQuery = query(
      collection(db, "bookings"),
      where("status", "==", "waiting")
    );
    const unsubWait = onSnapshot(waitQuery, async (snap) => {
      const list = await Promise.all(
        snap.docs.map(async (d) => {
          const b = d.data();
          const userSnap = await getDoc(doc(db, "users", b.userId));
          return {
            id: d.id,
            type: "ride",
            ...b,
            customerName: userSnap.data()?.fullName,
            customerPhone: userSnap.data()?.phone,
          };
        })
      );
      setWaitingBookings(list);
    });

    const waitBoxQuery = query(
      collection(db, "boxDelivery"),
      where("status", "==", "waiting")
    );
    const unsubWaitBox = onSnapshot(waitBoxQuery, async (snap) => {
      const list = await Promise.all(
        snap.docs.map(async (d) => {
          const b = d.data();
          const userSnap = await getDoc(doc(db, "users", b.userId));
          return {
            id: d.id,
            type: "box",
            ...b,
            customerName: userSnap.data()?.fullName,
            customerPhone: userSnap.data()?.phone,
          };
        })
      );
      setWaitingBoxBookings(list);
    });

    const myQuery = query(
      collection(db, "bookings"),
      where("driverId", "==", user.uid)
    );
    const unsubMy = onSnapshot(myQuery, async (snap) => {
      const list = await Promise.all(
        snap.docs.map(async (d) => {
          const b = d.data();
          let customerName = null;
          let customerPhone = null;
          if (b.userId) {
            const userSnap = await getDoc(doc(db, "users", b.userId));
            customerName = userSnap.data()?.fullName || null;
            customerPhone = userSnap.data()?.phone || null;
          }
          return { id: d.id, ...b, customerName, customerPhone };
        })
      );
      setMyBookings(list);
      setLoading(false);
    });

    return () => {
      unsubWait();
      unsubWaitBox();
      unsubMy();
    };
  }, [authReady, user]);

  // ACCEPT BOOKING
  const acceptBooking = async (item) => {
    try {
      const col = item.type === "box" ? "boxDelivery" : "bookings";
      const ref = doc(db, col, item.id);
      const snap = await getDoc(ref);
      const current = snap.data();
      if (current.status !== "waiting") {
        return alert("Already Accepted: Another driver accepted this.");
      }
      const driverSnap = await getDoc(doc(db, "users", user.uid));
      await updateDoc(ref, {
        status: "accepted",
        driverId: user.uid,
        driverName: driverSnap.data()?.fullName,
        driverPhone: driverSnap.data()?.phone,
        assignedDriver: driverSnap.data()?.fullName,
        driverVehicle: driverSnap.data()?.vehicle || null,
        updatedAt: new Date(),
      });
      alert("Booking Accepted!");
    } catch (err) {
      console.log("Accept error:", err);
    }
  };

  // CANCEL BOOKING
  const cancelBooking = async (item) => {
    try {
      const col = item.type === "box" ? "boxDelivery" : "bookings";
      await updateDoc(doc(db, col, item.id), {
        status: "canceled",
        driverId: user.uid,
        canceledBy: "driver",
        updatedAt: new Date(),
      });
      alert("Booking moved to Cancelled tab.");
    } catch (err) {
      console.log("Cancel error:", err);
    }
  };

  // TAB LISTS
  const waitingList = [...waitingBookings, ...waitingBoxBookings];
  const cancelList = myBookings.filter((b) => b.status === "canceled");
  const historyList = myBookings.filter((b) =>
    ["accepted", "completed"].includes(b.status)
  );
  const getList = () => {
    if (activeTab === "waiting") return waitingList;
    if (activeTab === "cancel") return cancelList;
    if (activeTab === "history") return historyList;
    return [];
  };

  if (!authReady || loading) {
    return <div style={{ padding: 50 }}>Loading...</div>;
  }

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <h2>🚖 Driver Panel</h2>
        <button onClick={handleLogout} style={{ color: "red" }}>
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
        <button onClick={() => setActiveTab("waiting")}>
          Waiting ({waitingList.length})
        </button>
        <button onClick={() => setActiveTab("cancel")}>
          Cancelled ({cancelList.length})
        </button>
        <button onClick={() => setActiveTab("history")}>
          History ({historyList.length})
        </button>
      </div>

      {/* Booking List */}
      <div>
        {getList().length === 0 ? (
          <p>No bookings available</p>
        ) : (
          getList().map((item) => (
            <div
              key={item.id}
              style={{
                background: "#fff",
                padding: 15,
                borderRadius: 12,
                boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                marginBottom: 15,
              }}
            >
              <h4>{item.type === "box" ? "📦 Box Delivery" : "🚕 Ride Booking"}</h4>
              <p>👤 {item.customerName}</p>
              <p>📞 {item.customerPhone}</p>
              <p>📍 Pickup: {item.pickupName || item.pickup || "N/A"}</p>
              <p>🏁 Destination: {item.destinationName || item.destination || "N/A"}</p>

              {activeTab === "waiting" && (
                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={() => acceptBooking(item)}
                    style={{ marginRight: 10, padding: "6px 12px" }}
                  >
                    Accept Booking
                  </button>
                  <button
                    onClick={() => cancelBooking(item)}
                    style={{ padding: "6px 12px", background: "#ff3b30", color: "#fff" }}
                  >
                    Cancel Booking
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
