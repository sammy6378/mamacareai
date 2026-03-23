// import type { DailyTip } from "@/components/types/all_types";
// import { supabase } from "@/config/superbase";

// /**
//  * Fetch daily tips ordered by latest update.
//  */
// export const getDailyTips = async (limit?: number): Promise<DailyTip[]> => {
//   try {
//     let query = supabase
//       .from("dailytips")
//       .select("*")
//       .order("updated_at", { ascending: false });

//     if (limit) {
//       query = query.limit(limit);
//     }

//     const { data, error } = await query;

//     if (error) {
//       throw error;
//     }

//     return (data || []) as DailyTip[];
//   } catch (error: any) {
//     console.error("Error fetching daily tips:", error);
//     throw new Error(error.message || "Failed to fetch daily tips");
//   }
// };

// /**
//  * Fetch daily tips filtered by category.
//  */
// export const getDailyTipsByCategory = async (
//   category: NonNullable<DailyTip["category"]>,
// ): Promise<DailyTip[]> => {
//   try {
//     const { data, error } = await supabase
//       .from("dailytips")
//       .select("*")
//       .eq("category", category)
//       .order("updated_at", { ascending: false });

//     if (error) {
//       throw error;
//     }

//     return (data || []) as DailyTip[];
//   } catch (error: any) {
//     console.error("Error fetching daily tips by category:", error);
//     throw new Error(error.message || "Failed to fetch daily tips");
//   }
// };






import type { DailyTip } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";

/**
 * Fetch daily tips ordered by latest update.
 */
export const getDailyTips = async (limit?: number): Promise<DailyTip[]> => {
  try {
    let query = supabase
      .from("daily_tips") // ✅ fixed: was "dailytips"
      .select("*")
      .order("updated_at", { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return (data || []) as DailyTip[];
  } catch (error: any) {
    console.error("Error fetching daily tips:", error);
    throw new Error(error.message || "Failed to fetch daily tips");
  }
};

/**
 * Fetch daily tips filtered by category.
 */
export const getDailyTipsByCategory = async (
  category: NonNullable<DailyTip["category"]>,
): Promise<DailyTip[]> => {
  try {
    const { data, error } = await supabase
      .from("daily_tips") // ✅ fixed: was "dailytips"
      .select("*")
      .eq("category", category)
      .order("updated_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data || []) as DailyTip[];
  } catch (error: any) {
    console.error("Error fetching daily tips by category:", error);
    throw new Error(error.message || "Failed to fetch daily tips");
  }
};