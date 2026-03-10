// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "mern-estate-e4f1d.firebaseapp.com",
  projectId: "mern-estate-e4f1d",
  storageBucket: "mern-estate-e4f1d.firebasestorage.app",
  messagingSenderId: "532705783502",
  appId: "1:532705783502:web:97dff15b32808e80a7aa9f"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);