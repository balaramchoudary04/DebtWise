import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { api, formatApiErrorDetail } from "../lib/api";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      // getSession also completes a Google redirect before resolving
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setUser(false);
        return null;
      }
      const { data: profile } = await api.get("/auth/me");
      setUser(profile);
      return profile;
    } catch {
      setUser(false);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setUser(false);
    });
    return () => data.subscription.unsubscribe();
  }, [checkAuth]);

  const requireProfile = useCallback(async () => {
    const profile = await checkAuth();
    if (!profile) throw new Error("Signed in, but the DebtWise server could not be reached.");
    return profile;
  }, [checkAuth]);

  const login = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return requireProfile();
  }, [requireProfile]);

  // Returns null when Supabase wants the email address confirmed first.
  const register = useCallback(async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo: `${window.location.origin}/login` },
    });
    if (error) throw error;
    return data.session ? requireProfile() : null;
  }, [requireProfile]);

  const loginWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (error) throw error;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(false);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, loginWithGoogle, logout, checkAuth, formatApiErrorDetail }),
    [user, loading, login, register, loginWithGoogle, logout, checkAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
