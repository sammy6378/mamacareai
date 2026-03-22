import { supabase } from "@/config/superbase";
import type { AuthError, Session, User } from "@supabase/supabase-js";

// ── Response wrapper ──────────────────────────────────────────────
// Every method returns the same shape so callers handle errors uniformly

interface AuthResult<T = null> {
  data: T | null;
  error: string | null;
}

// ── Types ─────────────────────────────────────────────────────────

export interface SignUpCredentials {
  email: string;
  password: string;
  full_name: string;
}

export interface SignInCredentials {
  email: string;
  password: string;
}

// ── Helpers ───────────────────────────────────────────────────────

const parseError = (error: AuthError | Error | unknown): string => {
  if (!error) return "Unknown error";
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
};

// ══════════════════════════════════════════════════════════════════
// AUTH SERVICE
// ══════════════════════════════════════════════════════════════════

export const authService = {
  // ── Sign Up ─────────────────────────────────────────────────────
  // Email confirmation is OFF in your dashboard so session is returned
  // immediately. The handle_new_user trigger fires on auth.users insert
  // and creates the profiles row automatically.

  async signUp(
    credentials: SignUpCredentials,
  ): Promise<AuthResult<{ user: User; session: Session }>> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            // this lands in raw_user_meta_data — our trigger reads it
            full_name: credentials.full_name,
          },
        },
      });

      if (error) return { data: null, error: parseError(error) };

      // with email confirmation OFF, user + session are always present
      if (!data.user || !data.session) {
        return { data: null, error: "Signup failed. Please try again." };
      }

      return {
        data: { user: data.user, session: data.session },
        error: null,
      };
    } catch (err) {
      return { data: null, error: parseError(err) };
    }
  },

  // ── Sign In ─────────────────────────────────────────────────────

  async signIn(
    credentials: SignInCredentials,
  ): Promise<AuthResult<{ user: User; session: Session }>> {
    try {
      const { data, error } =
        await supabase.auth.signInWithPassword(credentials);

      if (error) return { data: null, error: parseError(error) };

      return {
        data: { user: data.user, session: data.session },
        error: null,
      };
    } catch (err) {
      return { data: null, error: parseError(err) };
    }
  },

  // ── Sign Out ─────────────────────────────────────────────────────

  async signOut(): Promise<AuthResult> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) return { error: parseError(error), data: null };
      return { data: null, error: null };
    } catch (err) {
      return { data: null, error: parseError(err) };
    }
  },

  // ── Get current session ──────────────────────────────────────────
  // Use this on app boot to check if a persisted session still exists

  async getSession(): Promise<AuthResult<Session>> {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) return { data: null, error: parseError(error) };
      return { data: data.session, error: null };
    } catch (err) {
      return { data: null, error: parseError(err) };
    }
  },

  // ── Password reset ───────────────────────────────────────────────

  async resetPassword(email: string): Promise<AuthResult> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) return { data: null, error: parseError(error) };
      return { data: null, error: null };
    } catch (err) {
      return { data: null, error: parseError(err) };
    }
  },
};
