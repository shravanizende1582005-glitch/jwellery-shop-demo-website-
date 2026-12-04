// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDI_9M8izzIEsEK3UYjsfquhYf1wT0jrhw",
  authDomain: "porwal-jewellers.firebaseapp.com",
  databaseURL: "https://porwal-jewellers-default-rtdb.firebaseio.com",
  projectId: "porwal-jewellers",
  storageBucket: "porwal-jewellers.firebasestorage.app",
  messagingSenderId: "282320323094",
  appId: "1:282320323094:web:dd554f5077f055e16cab37",
  measurementId: "G-9CY9REH89H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
const database = getDatabase(app);

export { database };