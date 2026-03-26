import { SymptomLog } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";


// RETURN TYPE
type ServiceResult<T> = Promise<{ data: T | null; error: string | null }>;

function handleError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred";
}


// SAVE SYMPTOM LOG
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


// GET SYMPTOM LOG BY DATE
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


// get all logs for a user (used in insights generation)
export async function getUserLogs(userId: string): ServiceResult<SymptomLog[]> {
  try {
    const { data, error } = await supabase
      .from("symptom_logs")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}