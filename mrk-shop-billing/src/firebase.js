import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  // PASTE YOUR FIREBASE CONFIG OBJECT HERE FROM FIREBASE CONSOLE
  apiKey: "AIzaSyBQQ-_QEbStUBLAkq7ipFy-k0ANGVNO4_o",
  authDomain: "billingapp-a6d63.firebaseapp.com",
  databaseURL: "https://billingapp-a6d63-default-rtdb.firebaseio.com",
  projectId: "billingapp-a6d63",
  storageBucket: "billingapp-a6d63.firebasestorage.app",
  messagingSenderId: "995869914734",
  appId: "1:995869914734:web:5d81e290cc802dd1af187f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);