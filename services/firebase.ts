// Firebase Configuration
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBK8Z9FqL_tEbUyd4rB8TTx4ttK8m-fiGw",
  authDomain: "mam-bushra-app.firebaseapp.com",
  projectId: "mam-bushra-app",
  storageBucket: "mam-bushra-app.firebasestorage.app",
  messagingSenderId: "974794154278",
  appId: "1:974794154278:web:9a8feaaf6b025e5cab61e7",
  measurementId: "G-5Y8E4Q0V59"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore (Database)
export const db = getFirestore(app);

// Initialize Storage (For Images)
export const storage = getStorage(app);

export default app;
