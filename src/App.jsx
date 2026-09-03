import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "./components/firebase/firebaseConfig";
import Login from "./components/login/Login";
import SignUp from "./components/signup/SignUp";
import OuerServicesHome from "./components/ourServices/OuerServicesHome";
import Layout from "./components/layout/Layout";
import { setForceLogoutCallback } from "./components/utils/authUtils";
import ManPower from "./components/manpower/ManPower";
import HomeRent from "./components/home/HomeRent";
import HomeRentDetails from "./components/home/HomeRentDetails";
import Services from "./components/services/Services";
import ConstructionMaterials from "./components/construction/ConstructionMaterials";
import ConstructionDetails from "./components/construction/ConstructionDetails";
import ConstructionCart from "./components/construction/ConstructionCart";
import PaymentSelection from "./components/construction/PaymentSelection";
import NearbyProperties from "./components/nearByProperties/NearbyProperties";
import Enquiries from "./components/enquiries/Enquiries";
import AdminHome from "./components/adminScreens/AdminHome";
import AddAdmin from "./components/adminScreens/addAdmin/AddAdmin";
import AddServices from "./components/adminScreens/serviceScreen/AddServices";
import AddManPower from "./components/adminScreens/manPower/AddManPower";
import UpdateOrders from "./components/adminScreens/order/UpdateOrders";
import Users from "./components/adminScreens/users/Users";
import AddConstruction from "./components/adminScreens/construction/AddConstruction";
import AddHome from "./components/adminScreens/home/AddHome";
import AddProperties from "./components/adminScreens/properties/AddProperties";
import ChangePassword from "./components/changePassword/ChangePassword";
import CustomerCare from "./components/customerCare/CustomerCare";
import CivicAssist from "./components/civicAssist/CivicAssist";
import AddCivicAssist from "./components/adminScreens/civicAssist/AddCivicAssist";

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  // Force logout callback
  useEffect(() => {
    setForceLogoutCallback(() => {
      setUser(null);
      setInitializing(false);
      console.log("Force logout executed");
    });
  }, []);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null);
          setInitializing(false);
          return;
        }

        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const userSnap = await getDoc(userRef);

          if (!userSnap.exists()) {
            await signOut(auth);
            setUser(null);
          } else {
            setUser(firebaseUser);
          }
        } catch (error) {
          console.error("Auth listener error:", error);

          await signOut(auth);
          setUser(null);
        } finally {
          setInitializing(false);
        }
      }
    );

    return unsubscribe;
  }, []);

  if (initializing) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <Router>
      {user ? (
        <Layout user={user}>
          <Routes>
            <Route path="/" element={<OuerServicesHome />} />
            <Route path="/manpower" element={<ManPower />} />
            <Route path="/HomeRent" element={<HomeRent />} />
            <Route path="/Services" element={<Services />} />
            <Route path="/ConstructionMaterials" element={<ConstructionMaterials />}/>
            <Route path="/ConstructionDetails" element={<ConstructionDetails />}/>
            <Route path="/ConstructionCart" element={<ConstructionCart />}/>
            <Route path="/PaymentSelection" element={<PaymentSelection />}/>
            <Route path="/HomeRentDetails" element={<HomeRentDetails />} />
            <Route path="/NearbyProperties" element={<NearbyProperties />} />
            <Route path="/Enquiries" element={<Enquiries />} />
            <Route path="/adminHome" element={<AdminHome />} />
            <Route path="/addAdmin" element={<AddAdmin />} />
            <Route path="/AddServices" element={<AddServices/>} />
            <Route path="/AddManPower" element={<AddManPower/>} />
            <Route path="/UpdateOrders" element={<UpdateOrders/>} />
            <Route path="/Users" element={<Users/>} />
            <Route path="/AddConstruction" element={<AddConstruction/>} />
            <Route path="/AddHome" element={<AddHome/>} />
            <Route path="/AddProperties" element={<AddProperties/>} />
            <Route path="/change-password" element={<ChangePassword/>} />
            <Route path="/customer-care" element={<CustomerCare/>} />
            <Route path="/civicAssist" element={<CivicAssist/>} />
            <Route path="/AddCivicAssist" element={<AddCivicAssist />}/>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      ) : (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Router>
  );
}