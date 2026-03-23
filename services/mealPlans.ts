import { supabase } from "@/config/superbase";

// ══════════════════════════════════════════════════════════════════
// TYPES
// ══════════════════════════════════════════════════════════════════

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type MealPlanStatus = "active" | "completed" | "skipped";

export interface MealPlan {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  date: string;
  pregnancy_week: number | null;
  meal_type: MealType;
  meal_name: string;
  description: string | null;
  calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
  iron_mg: number | null;
  calcium_mg: number | null;
  folate_mcg: number | null;
  ingredients: string[] | null;
  tags: string[] | null;
  status: MealPlanStatus;
  rating: number | null;
  notes: string | null;
  ai_generated: boolean;
}

export type MealPlanInsert = Omit<
  MealPlan,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export type MealPlanUpdate = Partial<
  Omit<MealPlan, "id" | "user_id" | "created_at" | "updated_at">
>;

type ServiceResult<T> = Promise<{ data: T | null; error: string | null }>;

function handleError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred";
}

// ══════════════════════════════════════════════════════════════════
// CREATE — Insert a single meal plan entry
// ══════════════════════════════════════════════════════════════════

export async function createMealPlan(
  userId: string,
  form: MealPlanInsert
): ServiceResult<MealPlan> {
  try {
    const { data, error } = await supabase
      .from("meal_plans")
      .insert({ user_id: userId, ...form })
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// READ — Get all meal plans for a user on a specific date
// ══════════════════════════════════════════════════════════════════

export async function getMealPlansByDate(
  userId: string,
  date: string
): ServiceResult<MealPlan[]> {
  try {
    const { data, error } = await supabase
      .from("meal_plans")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("meal_type", { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: data ?? [], error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// READ — Get a single meal plan by id
// ══════════════════════════════════════════════════════════════════

export async function getMealPlanById(
  userId: string,
  mealPlanId: string
): ServiceResult<MealPlan> {
  try {
    const { data, error } = await supabase
      .from("meal_plans")
      .select("*")
      .eq("user_id", userId)
      .eq("id", mealPlanId)
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// READ — Get meal plans within a date range (e.g. weekly view)
// ══════════════════════════════════════════════════════════════════

export async function getMealPlansByDateRange(
  userId: string,
  from: string,
  to: string
): ServiceResult<MealPlan[]> {
  try {
    const { data, error } = await supabase
      .from("meal_plans")
      .select("*")
      .eq("user_id", userId)
      .gte("date", from)
      .lte("date", to)
      .order("date", { ascending: true })
      .order("meal_type", { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: data ?? [], error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// READ — Get meal plans filtered by status
// ══════════════════════════════════════════════════════════════════

export async function getMealPlansByStatus(
  userId: string,
  status: MealPlanStatus
): ServiceResult<MealPlan[]> {
  try {
    const { data, error } = await supabase
      .from("meal_plans")
      .select("*")
      .eq("user_id", userId)
      .eq("status", status)
      .order("date", { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: data ?? [], error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// UPDATE — Update any fields on a meal plan
// ══════════════════════════════════════════════════════════════════

export async function updateMealPlan(
  userId: string,
  mealPlanId: string,
  updates: MealPlanUpdate
): ServiceResult<MealPlan> {
  try {
    const { data, error } = await supabase
      .from("meal_plans")
      .update(updates)
      .eq("id", mealPlanId)
      .eq("user_id", userId) // prevents updating another user's row
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// UPDATE — Convenience: mark a meal as completed / skipped
// ══════════════════════════════════════════════════════════════════

export async function updateMealPlanStatus(
  userId: string,
  mealPlanId: string,
  status: MealPlanStatus
): ServiceResult<MealPlan> {
  return updateMealPlan(userId, mealPlanId, { status });
}

// ══════════════════════════════════════════════════════════════════
// UPDATE — Convenience: rate a meal after eating
// ══════════════════════════════════════════════════════════════════

export async function rateMealPlan(
  userId: string,
  mealPlanId: string,
  rating: 1 | 2 | 3 | 4 | 5
): ServiceResult<MealPlan> {
  return updateMealPlan(userId, mealPlanId, { rating });
}

// ══════════════════════════════════════════════════════════════════
// DELETE — Remove a meal plan entry
// ══════════════════════════════════════════════════════════════════

export async function deleteMealPlan(
  userId: string,
  mealPlanId: string
): ServiceResult<null> {
  try {
    const { error } = await supabase
      .from("meal_plans")
      .delete()
      .eq("id", mealPlanId)
      .eq("user_id", userId);

    if (error) return { data: null, error: error.message };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// DELETE — Remove all meal plans for a user on a specific date
// ══════════════════════════════════════════════════════════════════

export async function deleteMealPlansByDate(
  userId: string,
  date: string
): ServiceResult<null> {
  try {
    const { error } = await supabase
      .from("meal_plans")
      .delete()
      .eq("user_id", userId)
      .eq("date", date);

    if (error) return { data: null, error: error.message };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}