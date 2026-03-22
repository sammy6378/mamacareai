import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/config/superbase";
import { authService } from "@/services/authService";
import type { Session, User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  session: Session | null; // ← added: services need the token
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isAuthenticated: false,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Resolve persisted session from AsyncStorage on mount
    authService.getSession().then(({ data }) => {
      setSession(data);
      setUser(data?.user ?? null);
      setLoading(false); // ← loading done after initial resolve
    });

    // 2. Keep context in sync for every subsequent auth event
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      // don't touch loading here — initial load is already resolved above
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated: !!session, // ← session is the source of truth, not just user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
