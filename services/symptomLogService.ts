import { SymptomLog } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";

// ══════════════════════════════════════════════════════════════════
// RETURN TYPE
// Every function returns { data, error } — no throwing, caller decides
// ══════════════════════════════════════════════════════════════════

type ServiceResult<T> = Promise<{ data: T | null; error: string | null }>;

function handleError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred";
}

// ══════════════════════════════════════════════════════════════════
// SAVE SYMPTOM LOG
// Insert a new symptom log entry for the user
// ══════════════════════════════════════════════════════════════════

export async function saveSymptomLog(
  userId: string,
  form: Omit<SymptomLog, "id" | "user_id" | "created_at" | "updated_at">
): ServiceResult<SymptomLog> {
  try {
    const { data, error } = await supabase
      .from("symptom_logs")
      .insert({
        user_id: userId,
        ...form,
      })
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// GET SYMPTOM LOG BY DATE
// Fetch a symptom log for a specific user on a specific date
// ══════════════════════════════════════════════════════════════════

export async function getSymptomLogByDate(
  userId: string,
  date: string
): ServiceResult<SymptomLog> {
  try {
    const { data, error } = await supabase
      .from("symptom_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}
