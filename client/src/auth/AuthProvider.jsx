import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { http } from "../api/http";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [fbUser, setFbUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user || null);
      setDbUser(null);
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const res = await http.get("/registrations/me");
        setDbUser(res.data.user || null);
      } catch (e) {
        setDbUser(null);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const value = useMemo(
    () => ({
      fbUser,
      dbUser,
      loading,
      refresh: async () => {
        if (!auth.currentUser) return;
        const res = await http.get("/registrations/me");
        setDbUser(res.data.user || null);
      },
      logout: async () => {
        await signOut(auth);
      }
    }),
    [fbUser, dbUser, loading]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}
