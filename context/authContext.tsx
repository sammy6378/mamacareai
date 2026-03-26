import { supabase } from "@/config/superbase";
import { authService } from "@/services/authService";
import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isAuthenticated: false,
  refreshSession: async () => {},
  signOut: async () => {},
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

  const loadSession = async () => {
    try {
      const { data: sessionData } = await authService.getSession();
      setSession(sessionData);
      setUser(sessionData?.user ?? null);
    } catch (error) {
      console.error("Failed to load session:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshSession = async () => {
    try {
      const { data: newSession } = await authService.refreshSession();
      if (newSession) {
        setSession(newSession);
        setUser(newSession.user ?? null);
      }
    } catch (error) {
      console.error("Failed to refresh session:", error);
    }
  };

  const signOut = async () => {
    await authService.signOut();
    setSession(null);
    setUser(null);
  };

  useEffect(() => {
    // 1. Load initial session from AsyncStorage
    loadSession();

    // 2. Listen for auth state changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      console.log("Auth state changed:", _event);
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    // 3. Handle app state changes (background/foreground)
    // This helps refresh token when app comes back to foreground
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === "active") {
        // App came to foreground, check if session is still valid
        const isValid = await authService.isSessionValid();
        if (!isValid && session) {
          // Session expired, try to refresh
          await refreshSession();
        }
      }
    };

    const appStateSubscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      subscription.unsubscribe();
      appStateSubscription.remove();
    };
  }, [session]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated: !!session,
        refreshSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
