import type { SymptomLog } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";

/**
 * Saves a symptom log entry to the database
 * Automatically links to the authenticated user via user_id
 */
export const saveSymptomLog = async (
  userId: string,
  logData: Omit<SymptomLog, "id" | "user_id" | "created_at" | "updated_at">,
): Promise<SymptomLog> => {
  try {
    const { data, error } = await supabase
      .from("symptom_logs")
      .insert({
        user_id: userId,
        date: logData.date,
        symptoms: logData.symptoms,
        pregnancy_week: logData.pregnancy_week,
        severity: logData.severity,
        duration: logData.duration,
        notes: logData.notes,
        pain_level: logData.pain_level,
        pain_location: logData.pain_location,
        mood: logData.mood,
        sleep_hours: logData.sleep_hours,
        water_intake: logData.water_intake,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    console.log("✅ Symptom log saved successfully");
    return data as SymptomLog;
  } catch (error: any) {
    console.error("Error saving symptom log:", error);
    throw new Error(error.message || "Failed to save symptom log");
  }
};

/**
 * Updates an existing symptom log entry
 */
export const updateSymptomLog = async (
  logId: string,
  userId: string,
  logData: Partial<Omit<SymptomLog, "id" | "user_id" | "created_at">>,
): Promise<SymptomLog> => {
  try {
    const { data, error } = await supabase
      .from("symptom_logs")
      .update({
        ...logData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", logId)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    console.log("✅ Symptom log updated successfully");
    return data as SymptomLog;
  } catch (error: any) {
    console.error("Error updating symptom log:", error);
    throw new Error(error.message || "Failed to update symptom log");
  }
};

/**
 * Retrieves symptom logs for a specific user
 */
export const getUserSymptomLogs = async (
  userId: string,
  limit?: number,
): Promise<SymptomLog[]> => {
  try {
    let query = supabase
      .from("symptom_logs")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return (data || []) as SymptomLog[];
  } catch (error: any) {
    console.error("Error fetching symptom logs:", error);
    throw new Error(error.message || "Failed to fetch symptom logs");
  }
};

/**
 * Retrieves a single symptom log by date for a user
 */
export const getSymptomLogByDate = async (
  userId: string,
  date: string,
): Promise<SymptomLog | null> => {
  try {
    const { data, error } = await supabase
      .from("symptom_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows found
      throw error;
    }

    return (data || null) as SymptomLog | null;
  } catch (error: any) {
    console.error("Error fetching symptom log:", error);
    if (error.code === "PGRST116") {
      return null; // No log for this date
    }
    throw new Error(error.message || "Failed to fetch symptom log");
  }
};

/**
 * Deletes a symptom log entry
 */
export const deleteSymptomLog = async (
  logId: string,
  userId: string,
): Promise<void> => {
  try {
    const { error } = await supabase
      .from("symptom_logs")
      .delete()
      .eq("id", logId)
      .eq("user_id", userId);

    if (error) {
      throw error;
    }

    console.log("✅ Symptom log deleted successfully");
  } catch (error: any) {
    console.error("Error deleting symptom log:", error);
    throw new Error(error.message || "Failed to delete symptom log");
  }
};
