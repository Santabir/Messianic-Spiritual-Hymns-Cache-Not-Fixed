import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyApIYgd1x1PtTnkBNKnSijBVhbJ2Qmwc04",
  authDomain: "messianic-spiritual-hymns.firebaseapp.com",
  projectId: "messianic-spiritual-hymns",
  storageBucket: "messianic-spiritual-hymns.firebasestorage.app",
  messagingSenderId: "763203131681",
  appId: "1:763203131681:web:9d20b184a349bcef950660"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and export it so your app can use it
export const db = getFirestore(app);