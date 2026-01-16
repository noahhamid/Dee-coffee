import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // Add this

const firebaseConfig = {
  apiKey: "AIzaSyDeF9xTWWv7NE4_BmQIZXlTFYeEQGS4bnM",
  authDomain: "dee-coffee.firebaseapp.com",
  projectId: "dee-coffee",
  storageBucket: "dee-coffee.firebasestorage.app",
  messagingSenderId: "502667519694",
  appId: "1:502667519694:web:c116d8addcfbc53718529f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app); // Export storage