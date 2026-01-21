export function mustEnv(name) {
  const value = import.meta.env[name];

  // Fail fast if missing or placeholder
  if (!value || value === "..." || value.includes("YOUR_")) {
    throw new Error(
      `Missing or invalid ${name}. Check client/.env and restart Vite.`
    );
  }

  return value;
}

export const firebaseConfig = {
  apiKey: mustEnv("VITE_FIREBASE_API_KEY"),
  authDomain: mustEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  projectId: mustEnv("VITE_FIREBASE_PROJECT_ID"),
  storageBucket: mustEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: mustEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  appId: mustEnv("VITE_FIREBASE_APP_ID"),
};

export const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

export const STRIPE_PUBLISHABLE_KEY =
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "";
