import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA87TXh1_oX8MI6SFVtDE0VEums1HuiKJM",
  authDomain: "emotiq-507808.firebaseapp.com",
  projectId: "emotiq-507808",
  storageBucket: "emotiq-507808.firebasestorage.app",
  messagingSenderId: "173098275",
  appId: "1:173098275:web:a2e79a5b67bac88ee37896"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;