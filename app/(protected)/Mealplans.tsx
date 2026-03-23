// import { supabase } from "@/config/superbase";
// import { useAuth } from "@/context/authContext";
// import { router } from "expo-router";
// import { useEffect, useRef, useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   Animated,
//   Dimensions,
//   Modal,
//   ScrollView,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";

// // ── Types ─────────────────────────────────────────────────────────────────────

// type MealType = "breakfast" | "lunch" | "dinner" | "snack";
// type MealPlanStatus = "active" | "completed" | "skipped";

// type MealPlan = {
//   id: string;
//   user_id: string;
//   date: string;
//   pregnancy_week: number | null;
//   meal_type: MealType;
//   meal_name: string;
//   description: string | null;
//   calories: number | null;
//   protein_g: number | null;
//   carbs_g: number | null;
//   fat_g: number | null;
//   fiber_g: number | null;
//   iron_mg: number | null;
//   calcium_mg: number | null;
//   folate_mcg: number | null;
//   ingredients: string[] | null;
//   tags: string[] | null;
//   status: MealPlanStatus;
//   rating: number | null;
//   notes: string | null;
//   ai_generated: boolean;
// };

// // ── Constants ─────────────────────────────────────────────────────────────────

// const SCREEN_WIDTH = Dimensions.get("window").width;

// const MEAL_SLOTS: { type: MealType; label: string; icon: string; time: string }[] = [
//   { type: "breakfast", label: "Breakfast", icon: "🌅", time: "7–9 AM" },
//   { type: "lunch", label: "Lunch", icon: "☀️", time: "12–2 PM" },
//   { type: "dinner", label: "Dinner", icon: "🌙", time: "6–8 PM" },
//   { type: "snack", label: "Snack", icon: "🍎", time: "Anytime" },
// ];

// const STATUS_CONFIG: Record<MealPlanStatus, { label: string; color: string; bg: string }> = {
//   active: { label: "Planned", color: "#6C63FF", bg: "#EEEEFF" },
//   completed: { label: "Eaten ✓", color: "#6B8F71", bg: "#E8EFE9" },
//   skipped: { label: "Skipped", color: "#9CA3AF", bg: "#F3F4F6" },
// };

// const TAG_COLORS: Record<string, { color: string; bg: string }> = {
//   vegetarian: { color: "#6B8F71", bg: "#E8EFE9" },
//   "high-iron": { color: "#C17B4E", bg: "#F5EBE0" },
//   "high-folate": { color: "#7B6FA8", bg: "#EEEEFF" },
//   "low-sugar": { color: "#4E7EA8", bg: "#E0EBF5" },
//   "high-protein": { color: "#B05C6E", bg: "#F5E0E8" },
//   "high-calcium": { color: "#4E8FA8", bg: "#E0F0F5" },
//   vegan: { color: "#5C8F6B", bg: "#E0EFE4" },
// };

// // ── Helpers ───────────────────────────────────────────────────────────────────

// function toDateStr(date: Date) {
//   return date.toISOString().split("T")[0];
// }

// function formatDisplayDate(dateStr: string) {
//   const d = new Date(dateStr + "T00:00:00");
//   const today = toDateStr(new Date());
//   const tomorrow = toDateStr(new Date(Date.now() + 86400000));
//   const yesterday = toDateStr(new Date(Date.now() - 86400000));
//   if (dateStr === today) return "Today";
//   if (dateStr === tomorrow) return "Tomorrow";
//   if (dateStr === yesterday) return "Yesterday";
//   return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
// }

// function getDayStrip() {
//   const days = [];
//   for (let i = -3; i <= 6; i++) {
//     const d = new Date(Date.now() + i * 86400000);
//     days.push({
//       dateStr: toDateStr(d),
//       day: d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2),
//       num: d.getDate(),
//     });
//   }
//   return days;
// }

// function totalCalories(meals: MealPlan[]) {
//   return meals.reduce((s, m) => s + (m.calories || 0), 0);
// }

// function totalNutrient(meals: MealPlan[], key: keyof MealPlan) {
//   return meals.reduce((s, m) => s + ((m[key] as number) || 0), 0);
// }

// // ── Sub-components ────────────────────────────────────────────────────────────

// function NutrientPill({ label, value, unit, color }: {
//   label: string; value: number; unit: string; color: string;
// }) {
//   if (!value) return null;
//   return (
//     <View className="items-center px-3 py-2 rounded-xl mr-2" style={{ backgroundColor: color + "18" }}>
//       <Text className="text-sm font-bold" style={{ color }}>{Math.round(value)}</Text>
//       <Text className="text-xs" style={{ color: color + "CC" }}>{unit}</Text>
//       <Text className="text-xs text-muted">{label}</Text>
//     </View>
//   );
// }

// function StarRating({ rating, onChange }: { rating: number | null; onChange: (r: number) => void }) {
//   return (
//     <View className="flex-row gap-1">
//       {[1, 2, 3, 4, 5].map((star) => (
//         <TouchableOpacity key={star} onPress={() => onChange(star)}>
//           <Text style={{ fontSize: 22, color: (rating || 0) >= star ? "#F59E0B" : "#E5E7EB" }}>★</Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   );
// }

// // ── Meal Card ─────────────────────────────────────────────────────────────────

// function MealCard({
//   meal,
//   onStatusChange,
//   onRate,
//   onDelete,
// }: {
//   meal: MealPlan;
//   onStatusChange: (id: string, status: MealPlanStatus) => void;
//   onRate: (id: string, rating: number) => void;
//   onDelete: (id: string) => void;
// }) {
//   const [expanded, setExpanded] = useState(false);
//   const anim = useRef(new Animated.Value(0)).current;

//   function toggle() {
//     Animated.spring(anim, {
//       toValue: expanded ? 0 : 1,
//       useNativeDriver: true,
//       tension: 100,
//       friction: 10,
//     }).start();
//     setExpanded(!expanded);
//   }

//   const cfg = STATUS_CONFIG[meal.status];

//   return (
//     <View
//       className="bg-card rounded-2xl mb-3 overflow-hidden border border-gray-100"
//       style={{ opacity: meal.status === "skipped" ? 0.6 : 1 }}
//     >
//       {/* Main row */}
//       <TouchableOpacity
//         activeOpacity={0.85}
//         onPress={toggle}
//         className="p-4"
//       >
//         <View className="flex-row justify-between items-start">
//           <View className="flex-1 mr-3">
//             <View className="flex-row items-center gap-2 mb-1">
//               {meal.ai_generated && (
//                 <View className="px-2 py-0.5 rounded-full bg-[#EEEEFF]">
//                   <Text className="text-xs font-semibold text-primary">✦ AI</Text>
//                 </View>
//               )}
//               <View className="px-2 py-0.5 rounded-full" style={{ backgroundColor: cfg.bg }}>
//                 <Text className="text-xs font-semibold" style={{ color: cfg.color }}>{cfg.label}</Text>
//               </View>
//             </View>
//             <Text className="text-base font-bold text-dark" numberOfLines={1}>{meal.meal_name}</Text>
//             {meal.description ? (
//               <Text className="text-xs text-muted mt-0.5" numberOfLines={expanded ? undefined : 1}>
//                 {meal.description}
//               </Text>
//             ) : null}
//           </View>
//           <View className="items-end">
//             {meal.calories ? (
//               <Text className="text-lg font-bold text-dark">{meal.calories}</Text>
//             ) : null}
//             {meal.calories ? (
//               <Text className="text-xs text-muted">kcal</Text>
//             ) : null}
//             <Text className="text-xs text-muted mt-1">{expanded ? "▲" : "▼"}</Text>
//           </View>
//         </View>

//         {/* Tags */}
//         {meal.tags && meal.tags.length > 0 && (
//           <View className="flex-row flex-wrap gap-1.5 mt-2">
//             {meal.tags.map((tag) => {
//               const tc = TAG_COLORS[tag] || { color: "#9CA3AF", bg: "#F3F4F6" };
//               return (
//                 <View key={tag} className="px-2 py-0.5 rounded-full" style={{ backgroundColor: tc.bg }}>
//                   <Text className="text-xs font-medium" style={{ color: tc.color }}>{tag}</Text>
//                 </View>
//               );
//             })}
//           </View>
//         )}
//       </TouchableOpacity>

//       {/* Expanded detail */}
//       {expanded && (
//         <View className="px-4 pb-4 border-t border-gray-50">
//           {/* Macros */}
//           {(meal.protein_g || meal.carbs_g || meal.fat_g || meal.fiber_g) ? (
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3 -mx-1">
//               <View className="flex-row px-1">
//                 <NutrientPill label="Protein" value={meal.protein_g || 0} unit="g" color="#6C63FF" />
//                 <NutrientPill label="Carbs" value={meal.carbs_g || 0} unit="g" color="#C17B4E" />
//                 <NutrientPill label="Fat" value={meal.fat_g || 0} unit="g" color="#B05C6E" />
//                 <NutrientPill label="Fibre" value={meal.fiber_g || 0} unit="g" color="#6B8F71" />
//                 <NutrientPill label="Iron" value={meal.iron_mg || 0} unit="mg" color="#C17B4E" />
//                 <NutrientPill label="Calcium" value={meal.calcium_mg || 0} unit="mg" color="#4E8FA8" />
//                 <NutrientPill label="Folate" value={meal.folate_mcg || 0} unit="mcg" color="#7B6FA8" />
//               </View>
//             </ScrollView>
//           ) : null}

//           {/* Ingredients */}
//           {meal.ingredients && meal.ingredients.length > 0 && (
//             <View className="mt-3">
//               <Text className="text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Ingredients</Text>
//               <View className="flex-row flex-wrap gap-1.5">
//                 {meal.ingredients.map((ing) => (
//                   <View key={ing} className="bg-background px-2.5 py-1 rounded-full">
//                     <Text className="text-xs text-dark">{ing}</Text>
//                   </View>
//                 ))}
//               </View>
//             </View>
//           )}

//           {/* Notes */}
//           {meal.notes ? (
//             <View className="mt-3 bg-background rounded-xl p-3">
//               <Text className="text-xs text-muted italic">"{meal.notes}"</Text>
//             </View>
//           ) : null}

//           {/* Status actions */}
//           <View className="flex-row gap-2 mt-4">
//             {meal.status !== "completed" && (
//               <TouchableOpacity
//                 className="flex-1 py-2.5 rounded-xl items-center"
//                 style={{ backgroundColor: "#E8EFE9" }}
//                 onPress={() => onStatusChange(meal.id, "completed")}
//               >
//                 <Text className="text-sm font-semibold" style={{ color: "#6B8F71" }}>Mark Eaten ✓</Text>
//               </TouchableOpacity>
//             )}
//             {meal.status !== "skipped" && (
//               <TouchableOpacity
//                 className="flex-1 py-2.5 rounded-xl items-center"
//                 style={{ backgroundColor: "#F3F4F6" }}
//                 onPress={() => onStatusChange(meal.id, "skipped")}
//               >
//                 <Text className="text-sm font-semibold text-muted">Skip</Text>
//               </TouchableOpacity>
//             )}
//             {meal.status === "skipped" && (
//               <TouchableOpacity
//                 className="flex-1 py-2.5 rounded-xl items-center"
//                 style={{ backgroundColor: "#EEEEFF" }}
//                 onPress={() => onStatusChange(meal.id, "active")}
//               >
//                 <Text className="text-sm font-semibold text-primary">Restore</Text>
//               </TouchableOpacity>
//             )}
//             <TouchableOpacity
//               className="py-2.5 px-3 rounded-xl items-center"
//               style={{ backgroundColor: "#FEE2E2" }}
//               onPress={() => onDelete(meal.id)}
//             >
//               <Text className="text-sm font-semibold" style={{ color: "#B05C6E" }}>✕</Text>
//             </TouchableOpacity>
//           </View>

//           {/* Rating (only if completed) */}
//           {meal.status === "completed" && (
//             <View className="mt-3 items-center">
//               <Text className="text-xs text-muted mb-1.5">How was it?</Text>
//               <StarRating rating={meal.rating} onChange={(r) => onRate(meal.id, r)} />
//             </View>
//           )}
//         </View>
//       )}
//     </View>
//   );
// }

// // ── Add Meal Modal ────────────────────────────────────────────────────────────

// function AddMealModal({
//   visible,
//   date,
//   onClose,
//   onSave,
// }: {
//   visible: boolean;
//   date: string;
//   onClose: () => void;
//   onSave: (meal: Partial<MealPlan>) => Promise<void>;
// }) {
//   const [mealType, setMealType] = useState<MealType>("breakfast");
//   const [mealName, setMealName] = useState("");
//   const [description, setDescription] = useState("");
//   const [calories, setCalories] = useState("");
//   const [protein, setProtein] = useState("");
//   const [carbs, setCarbs] = useState("");
//   const [fat, setFat] = useState("");
//   const [ingredients, setIngredients] = useState("");
//   const [tags, setTags] = useState("");
//   const [notes, setNotes] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [errors, setErrors] = useState<{ mealName?: string }>({});

//   function reset() {
//     setMealName(""); setDescription(""); setCalories("");
//     setProtein(""); setCarbs(""); setFat("");
//     setIngredients(""); setTags(""); setNotes("");
//     setErrors({});
//   }

//   async function handleSave() {
//     if (!mealName.trim()) {
//       setErrors({ mealName: "Meal name is required." });
//       return;
//     }
//     setLoading(true);
//     try {
//       await onSave({
//         date,
//         meal_type: mealType,
//         meal_name: mealName.trim(),
//         description: description.trim() || null,
//         calories: calories ? parseInt(calories) : null,
//         protein_g: protein ? parseFloat(protein) : null,
//         carbs_g: carbs ? parseFloat(carbs) : null,
//         fat_g: fat ? parseFloat(fat) : null,
//         ingredients: ingredients ? ingredients.split(",").map((s) => s.trim()).filter(Boolean) : null,
//         tags: tags ? tags.split(",").map((s) => s.trim()).filter(Boolean) : null,
//         notes: notes.trim() || null,
//         status: "active",
//         ai_generated: false,
//       });
//       reset();
//       onClose();
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
//       <View className="flex-1 bg-background">
//         {/* Modal header */}
//         <View className="flex-row items-center justify-between px-5 pt-6 pb-4 bg-card border-b border-gray-100">
//           <TouchableOpacity onPress={() => { reset(); onClose(); }}>
//             <Text className="text-base text-muted">Cancel</Text>
//           </TouchableOpacity>
//           <Text className="text-base font-bold text-dark">Add Meal</Text>
//           <TouchableOpacity onPress={handleSave} disabled={loading}>
//             {loading ? (
//               <ActivityIndicator color="#6C63FF" size="small" />
//             ) : (
//               <Text className="text-base font-bold text-primary">Save</Text>
//             )}
//           </TouchableOpacity>
//         </View>

//         <ScrollView
//           className="flex-1"
//           contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
//           keyboardShouldPersistTaps="handled"
//           showsVerticalScrollIndicator={false}
//         >
//           {/* Meal type selector */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Meal Type</Text>
//           <View className="flex-row gap-2 mb-5">
//             {MEAL_SLOTS.map((slot) => (
//               <TouchableOpacity
//                 key={slot.type}
//                 onPress={() => setMealType(slot.type)}
//                 className="flex-1 items-center py-2.5 rounded-xl border"
//                 style={{
//                   backgroundColor: mealType === slot.type ? "#6C63FF" : "#FFFFFF",
//                   borderColor: mealType === slot.type ? "#6C63FF" : "#E5E7EB",
//                 }}
//               >
//                 <Text style={{ fontSize: 18 }}>{slot.icon}</Text>
//                 <Text
//                   className="text-xs font-semibold mt-0.5"
//                   style={{ color: mealType === slot.type ? "#FFFFFF" : "#9CA3AF" }}
//                 >
//                   {slot.label}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>

//           {/* Meal name */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Meal Name *</Text>
//           <TextInput
//             value={mealName}
//             onChangeText={(t) => { setMealName(t); setErrors({}); }}
//             placeholder="e.g. Lentil soup with spinach"
//             placeholderTextColor="#9CA3AF"
//             className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-1"
//           />
//           {errors.mealName ? (
//             <Text className="text-xs mb-3" style={{ color: "#B05C6E" }}>{errors.mealName}</Text>
//           ) : <View className="mb-4" />}

//           {/* Description */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Description</Text>
//           <TextInput
//             value={description}
//             onChangeText={setDescription}
//             placeholder="Brief description..."
//             placeholderTextColor="#9CA3AF"
//             multiline
//             numberOfLines={2}
//             className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-4"
//             style={{ textAlignVertical: "top", minHeight: 64 }}
//           />

//           {/* Calories + macros */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Nutrition</Text>
//           <View className="flex-row gap-2 mb-2">
//             {[
//               { label: "Calories (kcal)", value: calories, setter: setCalories },
//               { label: "Protein (g)", value: protein, setter: setProtein },
//             ].map(({ label, value, setter }) => (
//               <View key={label} className="flex-1">
//                 <Text className="text-xs text-muted mb-1">{label}</Text>
//                 <TextInput
//                   value={value}
//                   onChangeText={setter}
//                   keyboardType="numeric"
//                   placeholder="0"
//                   placeholderTextColor="#9CA3AF"
//                   className="bg-card border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-dark"
//                 />
//               </View>
//             ))}
//           </View>
//           <View className="flex-row gap-2 mb-4">
//             {[
//               { label: "Carbs (g)", value: carbs, setter: setCarbs },
//               { label: "Fat (g)", value: fat, setter: setFat },
//             ].map(({ label, value, setter }) => (
//               <View key={label} className="flex-1">
//                 <Text className="text-xs text-muted mb-1">{label}</Text>
//                 <TextInput
//                   value={value}
//                   onChangeText={setter}
//                   keyboardType="numeric"
//                   placeholder="0"
//                   placeholderTextColor="#9CA3AF"
//                   className="bg-card border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-dark"
//                 />
//               </View>
//             ))}
//           </View>

//           {/* Ingredients */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">
//             Ingredients <Text className="normal-case font-normal">(comma-separated)</Text>
//           </Text>
//           <TextInput
//             value={ingredients}
//             onChangeText={setIngredients}
//             placeholder="Lentils, spinach, tomatoes, garlic..."
//             placeholderTextColor="#9CA3AF"
//             className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-4"
//           />

//           {/* Tags */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">
//             Tags <Text className="normal-case font-normal">(comma-separated)</Text>
//           </Text>
//           <TextInput
//             value={tags}
//             onChangeText={setTags}
//             placeholder="high-iron, vegetarian, high-folate..."
//             placeholderTextColor="#9CA3AF"
//             className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-4"
//           />

//           {/* Notes */}
//           <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Notes</Text>
//           <TextInput
//             value={notes}
//             onChangeText={setNotes}
//             placeholder="Any notes about this meal..."
//             placeholderTextColor="#9CA3AF"
//             multiline
//             numberOfLines={2}
//             className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark"
//             style={{ textAlignVertical: "top", minHeight: 64 }}
//           />
//         </ScrollView>
//       </View>
//     </Modal>
//   );
// }

// // ── Main Screen ───────────────────────────────────────────────────────────────

// export default function MealPlansScreen() {
//   const { user } = useAuth();
//   const today = toDateStr(new Date());
//   const [selectedDate, setSelectedDate] = useState(today);
//   const [meals, setMeals] = useState<MealPlan[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [showAdd, setShowAdd] = useState(false);
//   const dayStrip = getDayStrip();
//   const dayScrollRef = useRef<ScrollView>(null);

//   useEffect(() => {
//     fetchMeals(selectedDate);
//   }, [selectedDate]);

//   // Scroll day strip to show today roughly centered
//   useEffect(() => {
//     setTimeout(() => {
//       dayScrollRef.current?.scrollTo({ x: 3 * 60 - 20, animated: false });
//     }, 100);
//   }, []);

//   async function fetchMeals(date: string) {
//     if (!user?.id) return;
//     setLoading(true);
//     try {
//       const { data, error } = await supabase
//         .from("meal_plans")
//         .select("*")
//         .eq("user_id", user.id)
//         .eq("date", date)
//         .order("meal_type");
//       if (error) throw error;
//       setMeals((data as MealPlan[]) || []);
//     } catch (err: any) {
//       console.error("Failed to fetch meals:", err.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function handleAddMeal(partial: Partial<MealPlan>) {
//     if (!user?.id) return;
//     const { data, error } = await supabase
//       .from("meal_plans")
//       .insert({ ...partial, user_id: user.id })
//       .select()
//       .single();
//     if (error) {
//       Alert.alert("Error", error.message);
//       return;
//     }
//     setMeals((prev) => [...prev, data as MealPlan]);
//   }

//   async function handleStatusChange(id: string, status: MealPlanStatus) {
//     const { error } = await supabase
//       .from("meal_plans")
//       .update({ status })
//       .eq("id", id);
//     if (error) { Alert.alert("Error", error.message); return; }
//     setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
//   }

//   async function handleRate(id: string, rating: number) {
//     const { error } = await supabase
//       .from("meal_plans")
//       .update({ rating })
//       .eq("id", id);
//     if (error) { Alert.alert("Error", error.message); return; }
//     setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, rating } : m)));
//   }

//   async function handleDelete(id: string) {
//     Alert.alert("Remove meal", "Are you sure you want to remove this meal?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Remove", style: "destructive", onPress: async () => {
//           const { error } = await supabase.from("meal_plans").delete().eq("id", id);
//           if (error) { Alert.alert("Error", error.message); return; }
//           setMeals((prev) => prev.filter((m) => m.id !== id));
//         },
//       },
//     ]);
//   }

//   const caloriesTotal = totalCalories(meals);
//   const proteinTotal = Math.round(totalNutrient(meals, "protein_g"));
//   const carbsTotal = Math.round(totalNutrient(meals, "carbs_g"));
//   const fatTotal = Math.round(totalNutrient(meals, "fat_g"));
//   const completedCount = meals.filter((m) => m.status === "completed").length;
//   const totalCount = meals.length;

//   return (
//     <View className="flex-1 bg-background">

//       {/* ── Header ── */}
//       <View className="px-5 pt-14 pb-2 bg-background">
//         <View className="flex-row items-center justify-between mb-1">
//           <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
//             <Text className="text-2xl text-dark">←</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             onPress={() => setShowAdd(true)}
//             className="flex-row items-center gap-1.5 bg-primary px-4 py-2 rounded-xl"
//           >
//             <Text className="text-white text-sm font-bold">+ Add Meal</Text>
//           </TouchableOpacity>
//         </View>
//         <Text className="text-2xl font-bold text-dark">Meal Plans</Text>
//         <Text className="text-sm text-muted">{formatDisplayDate(selectedDate)}</Text>
//       </View>

//       {/* ── Day strip ── */}
//       <ScrollView
//         ref={dayScrollRef}
//         horizontal
//         showsHorizontalScrollIndicator={false}
//         contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
//         className="bg-background"
//       >
//         {dayStrip.map(({ dateStr, day, num }) => {
//           const isSelected = dateStr === selectedDate;
//           const isToday = dateStr === today;
//           return (
//             <TouchableOpacity
//               key={dateStr}
//               onPress={() => setSelectedDate(dateStr)}
//               className="items-center mx-1.5 py-2 px-2 rounded-2xl"
//               style={{
//                 backgroundColor: isSelected ? "#6C63FF" : isToday ? "#EEEEFF" : "transparent",
//                 minWidth: 44,
//               }}
//             >
//               <Text
//                 className="text-xs font-medium mb-1"
//                 style={{ color: isSelected ? "#FFFFFF" : "#9CA3AF" }}
//               >
//                 {day}
//               </Text>
//               <Text
//                 className="text-base font-bold"
//                 style={{ color: isSelected ? "#FFFFFF" : isToday ? "#6C63FF" : "#1F1F39" }}
//               >
//                 {num}
//               </Text>
//               {isToday && !isSelected && (
//                 <View className="w-1 h-1 rounded-full bg-primary mt-1" />
//               )}
//             </TouchableOpacity>
//           );
//         })}
//       </ScrollView>

//       {/* ── Daily summary bar ── */}
//       {meals.length > 0 && (
//         <View className="mx-5 mb-3 bg-card rounded-2xl p-3 border border-gray-100">
//           <View className="flex-row items-center justify-between mb-2">
//             <Text className="text-xs font-semibold text-muted uppercase tracking-wide">Daily summary</Text>
//             <Text className="text-xs text-muted">
//               {completedCount}/{totalCount} meals eaten
//             </Text>
//           </View>
//           <View className="flex-row items-end justify-between">
//             <View className="items-center">
//               <Text className="text-xl font-bold text-dark">{caloriesTotal}</Text>
//               <Text className="text-xs text-muted">kcal</Text>
//             </View>
//             <View className="flex-row gap-3">
//               {proteinTotal > 0 && (
//                 <View className="items-center">
//                   <Text className="text-sm font-bold text-primary">{proteinTotal}g</Text>
//                   <Text className="text-xs text-muted">protein</Text>
//                 </View>
//               )}
//               {carbsTotal > 0 && (
//                 <View className="items-center">
//                   <Text className="text-sm font-bold" style={{ color: "#C17B4E" }}>{carbsTotal}g</Text>
//                   <Text className="text-xs text-muted">carbs</Text>
//                 </View>
//               )}
//               {fatTotal > 0 && (
//                 <View className="items-center">
//                   <Text className="text-sm font-bold" style={{ color: "#B05C6E" }}>{fatTotal}g</Text>
//                   <Text className="text-xs text-muted">fat</Text>
//                 </View>
//               )}
//             </View>
//           </View>
//           {/* Progress bar */}
//           <View className="mt-2 h-1.5 rounded-full bg-background overflow-hidden">
//             <View
//               className="h-1.5 rounded-full bg-primary"
//               style={{ width: totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}%` : "0%" }}
//             />
//           </View>
//         </View>
//       )}

//       {/* ── Content ── */}
//       {loading ? (
//         <View className="flex-1 items-center justify-center">
//           <ActivityIndicator color="#6C63FF" size="large" />
//           <Text className="text-sm text-muted mt-3">Loading meals…</Text>
//         </View>
//       ) : (
//         <ScrollView
//           className="flex-1"
//           contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
//           showsVerticalScrollIndicator={false}
//         >
//           {MEAL_SLOTS.map((slot) => {
//             const slotMeals = meals.filter((m) => m.meal_type === slot.type);
//             return (
//               <View key={slot.type} className="mb-2">
//                 {/* Slot header */}
//                 <View className="flex-row items-center gap-2 mb-2 mt-3">
//                   <Text style={{ fontSize: 16 }}>{slot.icon}</Text>
//                   <Text className="text-sm font-bold text-dark">{slot.label}</Text>
//                   <Text className="text-xs text-muted">{slot.time}</Text>
//                   {slotMeals.length > 0 && (
//                     <View className="ml-auto bg-background rounded-full px-2 py-0.5">
//                       <Text className="text-xs text-muted">
//                         {slotMeals.reduce((s, m) => s + (m.calories || 0), 0)} kcal
//                       </Text>
//                     </View>
//                   )}
//                 </View>

//                 {slotMeals.length > 0 ? (
//                   slotMeals.map((meal) => (
//                     <MealCard
//                       key={meal.id}
//                       meal={meal}
//                       onStatusChange={handleStatusChange}
//                       onRate={handleRate}
//                       onDelete={handleDelete}
//                     />
//                   ))
//                 ) : (
//                   /* Empty slot */
//                   <TouchableOpacity
//                     onPress={() => setShowAdd(true)}
//                     className="border border-dashed border-gray-200 rounded-2xl py-4 items-center mb-3"
//                     style={{ backgroundColor: "#FAFAFA" }}
//                   >
//                     <Text className="text-xs text-muted">+ Add {slot.label.toLowerCase()}</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>
//             );
//           })}
//         </ScrollView>
//       )}

//       {/* ── Add Meal Modal ── */}
//       <AddMealModal
//         visible={showAdd}
//         date={selectedDate}
//         onClose={() => setShowAdd(false)}
//         onSave={handleAddMeal}
//       />
//     </View>
//   );
// }




import { useAuth } from "@/context/authContext";
import {
  createMealPlan,
  deleteMealPlan,
  getMealPlansByDate,
  rateMealPlan,
  updateMealPlanStatus,
  type MealPlan,
  type MealPlanStatus,
  type MealType,
} from "@/services/mealPlans";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ── Constants ─────────────────────────────────────────────────────────────────

const SCREEN_WIDTH = Dimensions.get("window").width;

const MEAL_SLOTS: { type: MealType; label: string; icon: string; time: string }[] = [
  { type: "breakfast", label: "Breakfast", icon: "🌅", time: "7–9 AM" },
  { type: "lunch",     label: "Lunch",     icon: "☀️", time: "12–2 PM" },
  { type: "dinner",    label: "Dinner",    icon: "🌙", time: "6–8 PM" },
  { type: "snack",     label: "Snack",     icon: "🍎", time: "Anytime" },
];

const STATUS_CONFIG: Record<MealPlanStatus, { label: string; color: string; bg: string }> = {
  active:    { label: "Planned",  color: "#6C63FF", bg: "#EEEEFF" },
  completed: { label: "Eaten ✓", color: "#6B8F71", bg: "#E8EFE9" },
  skipped:   { label: "Skipped", color: "#9CA3AF", bg: "#F3F4F6" },
};

const TAG_COLORS: Record<string, { color: string; bg: string }> = {
  vegetarian:     { color: "#6B8F71", bg: "#E8EFE9" },
  "high-iron":    { color: "#C17B4E", bg: "#F5EBE0" },
  "high-folate":  { color: "#7B6FA8", bg: "#EEEEFF" },
  "low-sugar":    { color: "#4E7EA8", bg: "#E0EBF5" },
  "high-protein": { color: "#B05C6E", bg: "#F5E0E8" },
  "high-calcium": { color: "#4E8FA8", bg: "#E0F0F5" },
  vegan:          { color: "#5C8F6B", bg: "#E0EFE4" },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function toDateStr(date: Date) {
  return date.toISOString().split("T")[0];
}

function formatDisplayDate(dateStr: string) {
  const d         = new Date(dateStr + "T00:00:00");
  const today     = toDateStr(new Date());
  const tomorrow  = toDateStr(new Date(Date.now() + 86400000));
  const yesterday = toDateStr(new Date(Date.now() - 86400000));
  if (dateStr === today)     return "Today";
  if (dateStr === tomorrow)  return "Tomorrow";
  if (dateStr === yesterday) return "Yesterday";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function getDayStrip() {
  const days = [];
  for (let i = -3; i <= 6; i++) {
    const d = new Date(Date.now() + i * 86400000);
    days.push({
      dateStr: toDateStr(d),
      day: d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2),
      num: d.getDate(),
    });
  }
  return days;
}

function totalCalories(meals: MealPlan[]) {
  return meals.reduce((s, m) => s + (m.calories || 0), 0);
}

function totalNutrient(meals: MealPlan[], key: keyof MealPlan) {
  return meals.reduce((s, m) => s + ((m[key] as number) || 0), 0);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function NutrientPill({ label, value, unit, color }: {
  label: string; value: number; unit: string; color: string;
}) {
  if (!value) return null;
  return (
    <View className="items-center px-3 py-2 rounded-xl mr-2" style={{ backgroundColor: color + "18" }}>
      <Text className="text-sm font-bold" style={{ color }}>{Math.round(value)}</Text>
      <Text className="text-xs" style={{ color: color + "CC" }}>{unit}</Text>
      <Text className="text-xs text-muted">{label}</Text>
    </View>
  );
}

function StarRating({ rating, onChange }: { rating: number | null; onChange: (r: number) => void }) {
  return (
    <View className="flex-row gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onChange(star)}>
          <Text style={{ fontSize: 22, color: (rating || 0) >= star ? "#F59E0B" : "#E5E7EB" }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Meal Card ─────────────────────────────────────────────────────────────────

function MealCard({
  meal,
  onStatusChange,
  onRate,
  onDelete,
}: {
  meal: MealPlan;
  onStatusChange: (id: string, status: MealPlanStatus) => void;
  onRate: (id: string, rating: number) => void;
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  function toggle() {
    Animated.spring(anim, {
      toValue: expanded ? 0 : 1,
      useNativeDriver: true,
      tension: 100,
      friction: 10,
    }).start();
    setExpanded(!expanded);
  }

  const cfg = STATUS_CONFIG[meal.status];

  return (
    <View
      className="bg-card rounded-2xl mb-3 overflow-hidden border border-gray-100"
      style={{ opacity: meal.status === "skipped" ? 0.6 : 1 }}
    >
      <TouchableOpacity activeOpacity={0.85} onPress={toggle} className="p-4">
        <View className="flex-row justify-between items-start">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center gap-2 mb-1">
              {meal.ai_generated && (
                <View className="px-2 py-0.5 rounded-full bg-[#EEEEFF]">
                  <Text className="text-xs font-semibold text-primary">✦ AI</Text>
                </View>
              )}
              <View className="px-2 py-0.5 rounded-full" style={{ backgroundColor: cfg.bg }}>
                <Text className="text-xs font-semibold" style={{ color: cfg.color }}>{cfg.label}</Text>
              </View>
            </View>
            <Text className="text-base font-bold text-dark" numberOfLines={1}>{meal.meal_name}</Text>
            {meal.description ? (
              <Text className="text-xs text-muted mt-0.5" numberOfLines={expanded ? undefined : 1}>
                {meal.description}
              </Text>
            ) : null}
          </View>
          <View className="items-end">
            {meal.calories ? <Text className="text-lg font-bold text-dark">{meal.calories}</Text> : null}
            {meal.calories ? <Text className="text-xs text-muted">kcal</Text> : null}
            <Text className="text-xs text-muted mt-1">{expanded ? "▲" : "▼"}</Text>
          </View>
        </View>

        {meal.tags && meal.tags.length > 0 && (
          <View className="flex-row flex-wrap gap-1.5 mt-2">
            {meal.tags.map((tag) => {
              const tc = TAG_COLORS[tag] || { color: "#9CA3AF", bg: "#F3F4F6" };
              return (
                <View key={tag} className="px-2 py-0.5 rounded-full" style={{ backgroundColor: tc.bg }}>
                  <Text className="text-xs font-medium" style={{ color: tc.color }}>{tag}</Text>
                </View>
              );
            })}
          </View>
        )}
      </TouchableOpacity>

      {expanded && (
        <View className="px-4 pb-4 border-t border-gray-50">
          {(meal.protein_g || meal.carbs_g || meal.fat_g || meal.fiber_g) ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3 -mx-1">
              <View className="flex-row px-1">
                <NutrientPill label="Protein"  value={meal.protein_g  || 0} unit="g"   color="#6C63FF" />
                <NutrientPill label="Carbs"    value={meal.carbs_g    || 0} unit="g"   color="#C17B4E" />
                <NutrientPill label="Fat"      value={meal.fat_g      || 0} unit="g"   color="#B05C6E" />
                <NutrientPill label="Fibre"    value={meal.fiber_g    || 0} unit="g"   color="#6B8F71" />
                <NutrientPill label="Iron"     value={meal.iron_mg    || 0} unit="mg"  color="#C17B4E" />
                <NutrientPill label="Calcium"  value={meal.calcium_mg || 0} unit="mg"  color="#4E8FA8" />
                <NutrientPill label="Folate"   value={meal.folate_mcg || 0} unit="mcg" color="#7B6FA8" />
              </View>
            </ScrollView>
          ) : null}

          {meal.ingredients && meal.ingredients.length > 0 && (
            <View className="mt-3">
              <Text className="text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Ingredients</Text>
              <View className="flex-row flex-wrap gap-1.5">
                {meal.ingredients.map((ing) => (
                  <View key={ing} className="bg-background px-2.5 py-1 rounded-full">
                    <Text className="text-xs text-dark">{ing}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {meal.notes ? (
            <View className="mt-3 bg-background rounded-xl p-3">
              <Text className="text-xs text-muted italic">"{meal.notes}"</Text>
            </View>
          ) : null}

          <View className="flex-row gap-2 mt-4">
            {meal.status !== "completed" && (
              <TouchableOpacity
                className="flex-1 py-2.5 rounded-xl items-center"
                style={{ backgroundColor: "#E8EFE9" }}
                onPress={() => onStatusChange(meal.id, "completed")}
              >
                <Text className="text-sm font-semibold" style={{ color: "#6B8F71" }}>Mark Eaten ✓</Text>
              </TouchableOpacity>
            )}
            {meal.status !== "skipped" && (
              <TouchableOpacity
                className="flex-1 py-2.5 rounded-xl items-center"
                style={{ backgroundColor: "#F3F4F6" }}
                onPress={() => onStatusChange(meal.id, "skipped")}
              >
                <Text className="text-sm font-semibold text-muted">Skip</Text>
              </TouchableOpacity>
            )}
            {meal.status === "skipped" && (
              <TouchableOpacity
                className="flex-1 py-2.5 rounded-xl items-center"
                style={{ backgroundColor: "#EEEEFF" }}
                onPress={() => onStatusChange(meal.id, "active")}
              >
                <Text className="text-sm font-semibold text-primary">Restore</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              className="py-2.5 px-3 rounded-xl items-center"
              style={{ backgroundColor: "#FEE2E2" }}
              onPress={() => onDelete(meal.id)}
            >
              <Text className="text-sm font-semibold" style={{ color: "#B05C6E" }}>✕</Text>
            </TouchableOpacity>
          </View>

          {meal.status === "completed" && (
            <View className="mt-3 items-center">
              <Text className="text-xs text-muted mb-1.5">How was it?</Text>
              <StarRating rating={meal.rating} onChange={(r) => onRate(meal.id, r)} />
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ── Add Meal Modal ────────────────────────────────────────────────────────────

function AddMealModal({
  visible,
  date,
  onClose,
  onSave,
}: {
  visible: boolean;
  date: string;
  onClose: () => void;
  onSave: (meal: Partial<MealPlan>) => Promise<void>;
}) {
  const [mealType,    setMealType]    = useState<MealType>("breakfast");
  const [mealName,    setMealName]    = useState("");
  const [description, setDescription] = useState("");
  const [calories,    setCalories]    = useState("");
  const [protein,     setProtein]     = useState("");
  const [carbs,       setCarbs]       = useState("");
  const [fat,         setFat]         = useState("");
  const [ingredients, setIngredients] = useState("");
  const [tags,        setTags]        = useState("");
  const [notes,       setNotes]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [errors,      setErrors]      = useState<{ mealName?: string }>({});

  function reset() {
    setMealName(""); setDescription(""); setCalories("");
    setProtein(""); setCarbs(""); setFat("");
    setIngredients(""); setTags(""); setNotes("");
    setErrors({});
  }

  async function handleSave() {
    if (!mealName.trim()) {
      setErrors({ mealName: "Meal name is required." });
      return;
    }
    setLoading(true);
    try {
      await onSave({
        date,
        meal_type:    mealType,
        meal_name:    mealName.trim(),
        description:  description.trim() || null,
        calories:     calories    ? parseInt(calories)    : null,
        protein_g:    protein     ? parseFloat(protein)   : null,
        carbs_g:      carbs       ? parseFloat(carbs)     : null,
        fat_g:        fat         ? parseFloat(fat)       : null,
        ingredients:  ingredients ? ingredients.split(",").map((s) => s.trim()).filter(Boolean) : null,
        tags:         tags        ? tags.split(",").map((s) => s.trim()).filter(Boolean)        : null,
        notes:        notes.trim() || null,
        status:       "active",
        ai_generated: false,
      });
      reset();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-background">
        <View className="flex-row items-center justify-between px-5 pt-6 pb-4 bg-card border-b border-gray-100">
          <TouchableOpacity onPress={() => { reset(); onClose(); }}>
            <Text className="text-base text-muted">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-base font-bold text-dark">Add Meal</Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#6C63FF" size="small" />
              : <Text className="text-base font-bold text-primary">Save</Text>
            }
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Meal Type</Text>
          <View className="flex-row gap-2 mb-5">
            {MEAL_SLOTS.map((slot) => (
              <TouchableOpacity
                key={slot.type}
                onPress={() => setMealType(slot.type)}
                className="flex-1 items-center py-2.5 rounded-xl border"
                style={{
                  backgroundColor: mealType === slot.type ? "#6C63FF" : "#FFFFFF",
                  borderColor:     mealType === slot.type ? "#6C63FF" : "#E5E7EB",
                }}
              >
                <Text style={{ fontSize: 18 }}>{slot.icon}</Text>
                <Text
                  className="text-xs font-semibold mt-0.5"
                  style={{ color: mealType === slot.type ? "#FFFFFF" : "#9CA3AF" }}
                >
                  {slot.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Meal Name *</Text>
          <TextInput
            value={mealName}
            onChangeText={(t) => { setMealName(t); setErrors({}); }}
            placeholder="e.g. Lentil soup with spinach"
            placeholderTextColor="#9CA3AF"
            className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-1"
          />
          {errors.mealName
            ? <Text className="text-xs mb-3" style={{ color: "#B05C6E" }}>{errors.mealName}</Text>
            : <View className="mb-4" />
          }

          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Brief description..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={2}
            className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-4"
            style={{ textAlignVertical: "top", minHeight: 64 }}
          />

          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Nutrition</Text>
          <View className="flex-row gap-2 mb-2">
            {[
              { label: "Calories (kcal)", value: calories, setter: setCalories },
              { label: "Protein (g)",     value: protein,  setter: setProtein  },
            ].map(({ label, value, setter }) => (
              <View key={label} className="flex-1">
                <Text className="text-xs text-muted mb-1">{label}</Text>
                <TextInput
                  value={value}
                  onChangeText={setter}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  className="bg-card border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-dark"
                />
              </View>
            ))}
          </View>
          <View className="flex-row gap-2 mb-4">
            {[
              { label: "Carbs (g)", value: carbs, setter: setCarbs },
              { label: "Fat (g)",   value: fat,   setter: setFat   },
            ].map(({ label, value, setter }) => (
              <View key={label} className="flex-1">
                <Text className="text-xs text-muted mb-1">{label}</Text>
                <TextInput
                  value={value}
                  onChangeText={setter}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  className="bg-card border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-dark"
                />
              </View>
            ))}
          </View>

          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">
            Ingredients <Text className="normal-case font-normal">(comma-separated)</Text>
          </Text>
          <TextInput
            value={ingredients}
            onChangeText={setIngredients}
            placeholder="Lentils, spinach, tomatoes, garlic..."
            placeholderTextColor="#9CA3AF"
            className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-4"
          />

          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">
            Tags <Text className="normal-case font-normal">(comma-separated)</Text>
          </Text>
          <TextInput
            value={tags}
            onChangeText={setTags}
            placeholder="high-iron, vegetarian, high-folate..."
            placeholderTextColor="#9CA3AF"
            className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark mb-4"
          />

          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">Notes</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Any notes about this meal..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={2}
            className="bg-card border border-gray-200 rounded-xl px-4 py-3 text-sm text-dark"
            style={{ textAlignVertical: "top", minHeight: 64 }}
          />
        </ScrollView>
      </View>
    </Modal>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function MealPlansScreen() {
  const { user } = useAuth();
  const today = toDateStr(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [meals,        setMeals]        = useState<MealPlan[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [showAdd,      setShowAdd]      = useState(false);
  const dayStrip     = getDayStrip();
  const dayScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchMeals(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    setTimeout(() => {
      dayScrollRef.current?.scrollTo({ x: 3 * 60 - 20, animated: false });
    }, 100);
  }, []);

  async function fetchMeals(date: string) {
    if (!user?.id) return;
    setLoading(true);
    const { data, error } = await getMealPlansByDate(user.id, date);
    if (error) console.error("Failed to fetch meals:", error);
    setMeals(data ?? []);
    setLoading(false);
  }

  async function handleAddMeal(partial: Partial<MealPlan>) {
    if (!user?.id) return;
    const { data, error } = await createMealPlan(
      user.id,
      partial as Parameters<typeof createMealPlan>[1]
    );
    if (error) { Alert.alert("Error", error); return; }
    if (data)  setMeals((prev) => [...prev, data]);
  }

  async function handleStatusChange(id: string, status: MealPlanStatus) {
    if (!user?.id) return;
    const { error } = await updateMealPlanStatus(user.id, id, status);
    if (error) { Alert.alert("Error", error); return; }
    setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  }

  async function handleRate(id: string, rating: number) {
    if (!user?.id) return;
    const { error } = await rateMealPlan(user.id, id, rating as 1 | 2 | 3 | 4 | 5);
    if (error) { Alert.alert("Error", error); return; }
    setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, rating } : m)));
  }

  async function handleDelete(id: string) {
    if (!user?.id) return;
    Alert.alert("Remove meal", "Are you sure you want to remove this meal?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove", style: "destructive", onPress: async () => {
          const { error } = await deleteMealPlan(user.id!, id);
          if (error) { Alert.alert("Error", error); return; }
          setMeals((prev) => prev.filter((m) => m.id !== id));
        },
      },
    ]);
  }

  const caloriesTotal  = totalCalories(meals);
  const proteinTotal   = Math.round(totalNutrient(meals, "protein_g"));
  const carbsTotal     = Math.round(totalNutrient(meals, "carbs_g"));
  const fatTotal       = Math.round(totalNutrient(meals, "fat_g"));
  const completedCount = meals.filter((m) => m.status === "completed").length;
  const totalCount     = meals.length;

  return (
    <View className="flex-1 bg-background">

      {/* ── Header ── */}
      <View className="px-5 pt-14 pb-2 bg-background">
        <View className="flex-row items-center justify-between mb-1">
          <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
            <Text className="text-2xl text-dark">←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowAdd(true)}
            className="flex-row items-center gap-1.5 bg-primary px-4 py-2 rounded-xl"
          >
            <Text className="text-white text-sm font-bold">+ Add Meal</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-2xl font-bold text-dark">Meal Plans</Text>
        <Text className="text-sm text-muted">{formatDisplayDate(selectedDate)}</Text>
      </View>

      {/* ── Day strip ──────────────────────────────────────────────────────────
           FIX: `style={{ flexGrow: 0 }}` prevents the ScrollView from
           stretching to fill remaining vertical space.
           Each day item has a fixed `height: 64` so the selected-day
           background pill can never grow taller than the item itself.
      ─────────────────────────────────────────────────────────────────────── */}
      <ScrollView
        ref={dayScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
        style={{ flexGrow: 0 }}
      >
        {dayStrip.map(({ dateStr, day, num }) => {
          const isSelected = dateStr === selectedDate;
          const isToday    = dateStr === today;
          return (
            <TouchableOpacity
              key={dateStr}
              onPress={() => setSelectedDate(dateStr)}
              style={{
                alignItems: "center",
                justifyContent: "center",
                width: 44,
                height: 64,           // ← fixed height: kills the vertical stretch
                marginHorizontal: 4,
                borderRadius: 16,
                backgroundColor: isSelected
                  ? "#6C63FF"
                  : isToday
                  ? "#EEEEFF"
                  : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "500",
                  marginBottom: 4,
                  color: isSelected ? "#FFFFFF" : "#9CA3AF",
                }}
              >
                {day}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: isSelected ? "#FFFFFF" : isToday ? "#6C63FF" : "#1F1F39",
                }}
              >
                {num}
              </Text>
              {isToday && !isSelected && (
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: "#6C63FF",
                    marginTop: 3,
                  }}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Daily summary bar ── */}
      {meals.length > 0 && (
        <View className="mx-5 mb-3 bg-card rounded-2xl p-3 border border-gray-100">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-xs font-semibold text-muted uppercase tracking-wide">Daily summary</Text>
            <Text className="text-xs text-muted">{completedCount}/{totalCount} meals eaten</Text>
          </View>
          <View className="flex-row items-end justify-between">
            <View className="items-center">
              <Text className="text-xl font-bold text-dark">{caloriesTotal}</Text>
              <Text className="text-xs text-muted">kcal</Text>
            </View>
            <View className="flex-row gap-3">
              {proteinTotal > 0 && (
                <View className="items-center">
                  <Text className="text-sm font-bold text-primary">{proteinTotal}g</Text>
                  <Text className="text-xs text-muted">protein</Text>
                </View>
              )}
              {carbsTotal > 0 && (
                <View className="items-center">
                  <Text className="text-sm font-bold" style={{ color: "#C17B4E" }}>{carbsTotal}g</Text>
                  <Text className="text-xs text-muted">carbs</Text>
                </View>
              )}
              {fatTotal > 0 && (
                <View className="items-center">
                  <Text className="text-sm font-bold" style={{ color: "#B05C6E" }}>{fatTotal}g</Text>
                  <Text className="text-xs text-muted">fat</Text>
                </View>
              )}
            </View>
          </View>
          <View className="mt-2 h-1.5 rounded-full bg-background overflow-hidden">
            <View
              className="h-1.5 rounded-full bg-primary"
              style={{ width: totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}%` : "0%" }}
            />
          </View>
        </View>
      )}

      {/* ── Content ── */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#6C63FF" size="large" />
          <Text className="text-sm text-muted mt-3">Loading meals…</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {MEAL_SLOTS.map((slot) => {
            const slotMeals = meals.filter((m) => m.meal_type === slot.type);
            return (
              <View key={slot.type} className="mb-2">
                <View className="flex-row items-center gap-2 mb-2 mt-3">
                  <Text style={{ fontSize: 16 }}>{slot.icon}</Text>
                  <Text className="text-sm font-bold text-dark">{slot.label}</Text>
                  <Text className="text-xs text-muted">{slot.time}</Text>
                  {slotMeals.length > 0 && (
                    <View className="ml-auto bg-background rounded-full px-2 py-0.5">
                      <Text className="text-xs text-muted">
                        {slotMeals.reduce((s, m) => s + (m.calories || 0), 0)} kcal
                      </Text>
                    </View>
                  )}
                </View>

                {slotMeals.length > 0 ? (
                  slotMeals.map((meal) => (
                    <MealCard
                      key={meal.id}
                      meal={meal}
                      onStatusChange={handleStatusChange}
                      onRate={handleRate}
                      onDelete={handleDelete}
                    />
                  ))
                ) : (
                  <TouchableOpacity
                    onPress={() => setShowAdd(true)}
                    className="border border-dashed border-gray-200 rounded-2xl py-4 items-center mb-3"
                    style={{ backgroundColor: "#FAFAFA" }}
                  >
                    <Text className="text-xs text-muted">+ Add {slot.label.toLowerCase()}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* ── Add Meal Modal ── */}
      <AddMealModal
        visible={showAdd}
        date={selectedDate}
        onClose={() => setShowAdd(false)}
        onSave={handleAddMeal}
      />
    </View>
  );
}