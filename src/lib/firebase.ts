
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDXqf8NO4siq-mFyGR-R97KHU370IvQH5w",
  authDomain: "aquapure-water-store.firebaseapp.com",
  projectId: "aquapure-water-store",
  storageBucket: "aquapure-water-store.firebasestorage.app",
  messagingSenderId: "369590561411",
  appId: "1:369590561411:web:cf093ecfac59fa72ae09b6",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
