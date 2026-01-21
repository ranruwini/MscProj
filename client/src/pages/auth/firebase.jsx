import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { firebaseConfig } from "../env.jsx";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
