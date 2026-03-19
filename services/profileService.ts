import type {
    HealthBackground,
    UserProfile
} from "@/components/types/all_types";
import { supabase } from "@/config/superbase";

/**
 * Creates a user profile in the `profiles` table
 * Called immediately after user signs up
 * Note: If the table doesn't exist, this fails silently to allow signup to continue
 */
export const createProfile = async (
  userId: string,
  userData: {
    email: string;
    full_name: string;
    age?: number | null;
    phone?: string;
    location?: string;
    gender?: string;
  },
): Promise<UserProfile | null> => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        email: userData.email,
        full_name: userData.full_name,
        age: userData.age || null,
        phone: userData.phone || "",
        location: userData.location || "",
        gender: userData.gender || "female",
        phone_verified: false,
        email_verified: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      // If table doesn't exist, log warning but don't throw
      if (error.message.includes("schema cache")) {
        console.warn("⚠️ Profiles table not found. Create it in Supabase SQL editor:", error.message);
        return null;
      }
      throw error;
    }

    console.log("✅ Profile created successfully");
    return data as UserProfile;
  } catch (error: any) {
    console.error("Error creating profile:", error);
    // Don't throw - let signup continue even if profile creation fails
    return null;
  }
};

/**
 * Updates an existing user profile
 */
export const updateProfile = async (
  userId: string,
  profileData: Partial<Omit<UserProfile, "email" | "full_name">>,
): Promise<UserProfile> => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data as UserProfile;
  } catch (error: any) {
    console.error("Error updating profile:", error);
    throw new Error(error.message || "Failed to update profile");
  }
};

/**
 * Saves health background data to the `health_background` table
 * This includes pregnancy journey, dietary preferences, and health conditions
 * Note: If the table doesn't exist, this logs a warning but doesn't fail
 */
export const saveHealthBackground = async (
  userId: string,
  healthBackground: Omit<HealthBackground, "profile">,
): Promise<any> => {
  try {
    const { data, error } = await supabase
      .from("health_background")
      .insert({
        id: userId,
        pregnancy_journey: healthBackground.pregnancy_journey,
        dietary_preferences: healthBackground.dietary_preferences,
        health_conditions: healthBackground.health_conditions,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      // If table doesn't exist, log warning but don't throw
      if (error.message.includes("schema cache") || error.message.includes("does not exist")) {
        console.warn("⚠️ Health background table not found. Create it in Supabase SQL editor:", error.message);
        return null;
      }
      throw error;
    }

    console.log("✅ Health background saved successfully");
    return data;
  } catch (error: any) {
    console.error("Error saving health background:", error);
    // Don't throw - let the process continue
    return null;
  }
};

/**
 * Updates existing health background data
 */
export const updateHealthBackground = async (
  userId: string,
  healthBackground: Partial<Omit<HealthBackground, "profile">>,
): Promise<any> => {
  try {
    const { data, error } = await supabase
      .from("health_background")
      .update({
        ...healthBackground,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      // If table doesn't exist, log warning but don't throw
      if (error.message.includes("schema cache") || error.message.includes("does not exist")) {
        console.warn("⚠️ Health background table not found:", error.message);
        return null;
      }
      throw error;
    }

    return data;
  } catch (error: any) {
    console.error("Error updating health background:", error);
    // Don't throw - let the process continue
    return null;
  }
};

/**
 * Fetches user's health background
 */
export const getHealthBackground = async (userId: string): Promise<any> => {
  try {
    const { data, error } = await supabase
      .from("health_background")
      .select("*")
      .eq("id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows found, which is fine
      throw error;
    }

    return data || null;
  } catch (error: any) {
    console.error("Error fetching health background:", error);
    throw new Error(error.message || "Failed to fetch health background");
  }
};

/**
 * Fetches complete user profile data
 */
export const getProfile = async (userId: string): Promise<UserProfile | null> => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return data as UserProfile | null;
  } catch (error: any) {
    console.error("Error fetching profile:", error);
    throw new Error(error.message || "Failed to fetch profile");
  }
};
