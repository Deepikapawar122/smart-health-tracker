// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC_Y5VtZLDmiIuR25JZCIvzOmZH7b53Fhg",
  authDomain: "smart-health-tracker-2b2a9.firebaseapp.com",
  projectId: "smart-health-tracker-2b2a9",
  storageBucket: "smart-health-tracker-2b2a9.appspot.com",   // <-- FIXED
  messagingSenderId: "1080529739459",
  appId: "1:1080529739459:web:e5a82d5f98e553dfff8c76"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
