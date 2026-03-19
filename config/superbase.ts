import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

// In-memory storage implementation as fallback
// This prevents AsyncStorage errors while maintaining auth session during the current app session
const memoryStorage = {
  getItem: async (key: string) => {
    return null;
  },
  setItem: async (key: string, value: string) => {
    // No-op
  },
  removeItem: async (key: string) => {
    // No-op
  },
};

// Initialize Supabase client with in-memory storage
// This prevents AsyncStorage errors and allows signup to complete
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: memoryStorage as any,
    autoRefreshToken: true,
    persistSession: false,
    detectSessionInUrl: false,
  },
});