import { supabase } from "@/config/superbase";
import type { User } from "@supabase/supabase-js";

/**
 * Get user's full name and email from auth metadata
 * Useful for prefilling profile forms before profile is created
 */
export const getUserAuthMetadata = (user: User | null) => {
  if (!user) return { fullName: "", email: "" };

  return {
    fullName:
      user.user_metadata?.full_name || user.user_metadata?.display_name || "",
    email: user.email || "",
  };
};

/**
 * Sign up a new user with email, password, and full name
 * 1. Creates Supabase Auth account
 * 2. Stores user metadata (fullName, email) in auth.users
 * 3. User proceeds to onboarding steps
 * 4. Profile creation happens at the final onboarding step
 * 5. Email verification is sent after all steps are complete
 */
export const signUp = async (
  fullName: string,
  email: string,
  password: string,
): Promise<User> => {
  try {
    // Create auth account with metadata (display name)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          display_name: fullName,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!data.user) {
      throw new Error("Failed to create user account");
    }

    // Email confirmation may or may not be required
    if (!data.session) {
      console.log(
        "ℹ️ Email confirmation will be required after onboarding.",
      );
    }

    console.log("✅ User account created. Profile will be created after onboarding.");

    return data.user;
  } catch (error: any) {
    console.error("Sign up error:", error);
    throw new Error(error.message || "Failed to create account");
  }
};

/**
 * Send email verification link after onboarding is complete
 */
export const sendEmailVerification = async (email: string): Promise<void> => {
  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    if (error) {
      throw error;
    }

    console.log("✅ Verification email sent successfully");
  } catch (error: any) {
    console.error("Error sending verification email:", error);
    throw new Error(error.message || "Failed to send verification email");
  }
};


/**
 * Sign in existing user
 */
export const signIn = async (
  email: string,
  password: string,
): Promise<User> => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    if (!data.user) {
      throw new Error("Failed to sign in");
    }

    return data.user;
  } catch (error: any) {
    console.error("Sign in error:", error);
    throw new Error(error.message || "Failed to sign in");
  }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  } catch (error: any) {
    console.error("Sign out error:", error);
    throw new Error(error.message || "Failed to sign out");
  }
};


/**
 * Check if email exists in the system
 */
export const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("email")
      .eq("email", email)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // Row not found
        return false;
      }
      throw error;
    }

    return !!data;
  } catch (error: any) {
    console.error("Check email error:", error);
    return false;
  }
};


// profile
