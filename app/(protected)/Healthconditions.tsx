import { supabase } from "@/config/superbase";
import { useAuth } from "@/context/authContext";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Types ─────────────────────────────────────────────────────────────────────

type BloodGroup =
  | "A+"  | "A-"
  | "B+"  | "B-"
  | "AB+" | "AB-"
  | "O+"  | "O-"
  | "unknown";

type HealthForm = {
  blood_group: BloodGroup | null;
  preexisting_conditions: string[];
  allergies: string[];
  previous_pregnancy_conditions: string[];
};

// ── Constants ─────────────────────────────────────────────────────────────────

const BLOOD_GROUPS: BloodGroup[] = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "unknown",
];

const COMMON_CONDITIONS = [
  "Gestational Diabetes",
  "Hypertension",
  "Anaemia",
  "Thyroid Disorder",
  "PCOS",
  "Asthma",
  "Depression / Anxiety",
  "Diabetes Type 2",
  "Heart Disease",
];

const COMMON_ALLERGIES = [
  "Penicillin",
  "Aspirin",
  "Ibuprofen",
  "Sulfa Drugs",
  "Latex",
  "Contrast Dye",
  "Codeine",
  "NSAIDs",
];

const COMMON_PREV_CONDITIONS = [
  "Preeclampsia",
  "Miscarriage",
  "Preterm Birth",
  "C-Section",
  "Postpartum Depression",
  "Gestational Diabetes",
  "Stillbirth",
  "Ectopic Pregnancy",
];

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionLabel({ label, sub }: { label: string; sub?: string }) {
  return (
    <View className="mt-6 mb-3">
      <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] px-1">
        {label}
      </Text>
      {sub ? (
        <Text className="text-xs text-[#94A3B8] px-1 mt-0.5">{sub}</Text>
      ) : null}
    </View>
  );
}

function BloodGroupSelector({
  value,
  onChange,
}: {
  value: BloodGroup | null;
  onChange: (v: BloodGroup) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {BLOOD_GROUPS.map((bg) => {
        const selected = value === bg;
        const isUnknown = bg === "unknown";
        return (
          <TouchableOpacity
            key={bg}
            onPress={() => onChange(bg)}
            className="items-center justify-center rounded-2xl border"
            style={{
              width: isUnknown ? "100%" : 64,
              paddingVertical: 10,
              backgroundColor: selected ? "#EDF4EE" : "#FFFFFF",
              borderColor: selected ? "#6B8F71" : "#F1F5F9",
              borderWidth: 1.5,
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: selected ? 2 : 1 },
              shadowOpacity: selected ? 0.08 : 0.03,
              shadowRadius: selected ? 6 : 3,
              elevation: selected ? 2 : 1,
            }}
          >
            <Text
              className="text-sm font-bold"
              style={{ color: selected ? "#2D4A35" : "#94A3B8" }}
            >
              {isUnknown ? "Unknown / Not Sure" : bg}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function TagInput({
  tags,
  suggestions,
  onAdd,
  onRemove,
  placeholder,
  label,
  hint,
  icon,
}: {
  tags: string[];
  suggestions: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  placeholder: string;
  label: string;
  hint?: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}) {
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const filteredSuggestions = suggestions.filter(
    (s) =>
      !tags.includes(s) &&
      (input.trim() === "" || s.toLowerCase().includes(input.toLowerCase()))
  );

  function handleAdd(tag: string) {
    const trimmed = tag.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    onAdd(trimmed);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <View>
      <Text className="text-xs font-medium text-[#64748B] mb-1.5 ml-1">{label}</Text>
      {hint ? (
        <Text className="text-xs text-[#94A3B8] mb-2 ml-1">{hint}</Text>
      ) : null}

      {/* Tags display */}
      {tags.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mb-2.5">
          {tags.map((tag) => (
            <TouchableOpacity
              key={tag}
              onPress={() => onRemove(tag)}
              className="flex-row items-center bg-[#EDF4EE] px-3 py-1.5 rounded-full border border-[#6B8F71]/20"
            >
              <Text className="text-xs font-semibold text-[#2D4A35] mr-1.5">{tag}</Text>
              <Ionicons name="close" size={12} color="#6B8F71" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input row */}
      <View
        className="flex-row items-center bg-white rounded-2xl px-4 mb-2"
        style={{
          borderWidth: 1.5,
          borderColor: focused ? "#6B8F71" : "#F1F5F9",
          shadowColor: focused ? "#6B8F71" : "#0F172A",
          shadowOffset: { width: 0, height: focused ? 2 : 1 },
          shadowOpacity: focused ? 0.1 : 0.04,
          shadowRadius: focused ? 8 : 4,
          elevation: focused ? 3 : 1,
        }}
      >
        <Ionicons
          name={icon}
          size={16}
          color={focused ? "#6B8F71" : "#CBD5E1"}
          style={{ marginRight: 10 }}
        />
        <TextInput
          ref={inputRef}
          value={input}
          onChangeText={setInput}
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={() => handleAdd(input)}
          returnKeyType="done"
          className="flex-1 text-sm text-[#0F172A] py-3.5"
        />
        {input.trim().length > 0 && (
          <TouchableOpacity
            onPress={() => handleAdd(input)}
            className="bg-[#6B8F71] px-3 py-1.5 rounded-xl ml-2"
          >
            <Text className="text-xs font-bold text-white">Add</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Suggestions */}
      {filteredSuggestions.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mb-1">
          {filteredSuggestions.map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => handleAdd(s)}
              className="flex-row items-center bg-white px-3 py-1.5 rounded-full border border-[#F1F5F9]"
            >
              <Ionicons name="add" size={12} color="#94A3B8" style={{ marginRight: 4 }} />
              <Text className="text-xs text-[#64748B]">{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function SummaryPill({
  label,
  count,
  color,
  bg,
}: {
  label: string;
  count: number;
  color: string;
  bg: string;
}) {
  if (count === 0) return null;
  return (
    <View
      className="flex-row items-center px-3 py-1.5 rounded-full mr-2"
      style={{ backgroundColor: bg }}
    >
      <Text className="text-xs font-semibold mr-1" style={{ color }}>
        {count}
      </Text>
      <Text className="text-xs" style={{ color: color + "CC" }}>
        {label}
      </Text>
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function HealthConditions() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [form, setForm] = useState<HealthForm>({
    blood_group: null,
    preexisting_conditions: [],
    allergies: [],
    previous_pregnancy_conditions: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [original, setOriginal] = useState<HealthForm | null>(null);
  const [bloodGroupError, setBloodGroupError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    if (!user?.id) { setLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("blood_group, preexisting_conditions, allergies, previous_pregnancy_conditions")
        .eq("id", user.id)
        .single();

      if (error) throw error;

      const loaded: HealthForm = {
        blood_group: (data.blood_group as BloodGroup) || null,
        preexisting_conditions: data.preexisting_conditions || [],
        allergies: data.allergies || [],
        previous_pregnancy_conditions: data.previous_pregnancy_conditions || [],
      };

      setForm(loaded);
      setOriginal(loaded);
    } catch (err: any) {
      console.error("Failed to load health conditions:", err.message);
      Alert.alert("Error", "Could not load your health conditions.");
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof HealthForm>(key: K, value: HealthForm[K]) {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      setHasChanges(JSON.stringify(updated) !== JSON.stringify(original));
      return updated;
    });
  }

  function addTag(key: "preexisting_conditions" | "allergies" | "previous_pregnancy_conditions", tag: string) {
    updateField(key, [...form[key], tag]);
  }

  function removeTag(key: "preexisting_conditions" | "allergies" | "previous_pregnancy_conditions", tag: string) {
    updateField(key, form[key].filter((t) => t !== tag));
  }

  function validate(): boolean {
    if (!form.blood_group) {
      setBloodGroupError("Please select your blood group.");
      return false;
    }
    setBloodGroupError(null);
    return true;
  }

  async function handleSave() {
    if (!validate()) return;
    if (!user?.id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          blood_group: form.blood_group,
          preexisting_conditions: form.preexisting_conditions,
          allergies: form.allergies,
          previous_pregnancy_conditions: form.previous_pregnancy_conditions,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      setOriginal(form);
      setHasChanges(false);
      Alert.alert("Saved", "Your health conditions have been updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      console.error("Save error:", err.message);
      Alert.alert("Error", err.message || "Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleBack() {
    if (hasChanges) {
      Alert.alert(
        "Unsaved changes",
        "You have unsaved changes. Are you sure you want to go back?",
        [
          { text: "Stay", style: "cancel" },
          { text: "Discard", style: "destructive", onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  }

  const totalEntries =
    form.preexisting_conditions.length +
    form.allergies.length +
    form.previous_pregnancy_conditions.length;

  // ── Loading ──

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#6B8F71" size="large" />
        <Text className="text-sm text-[#94A3B8] mt-3">Loading health info…</Text>
      </View>
    );
  }

  // ── Render ──

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View
        className="flex-row items-center justify-between px-4 bg-background border-b border-[#F1F5F9]"
        style={{ paddingTop: insets.top + 12, paddingBottom: 14 }}
      >
        <TouchableOpacity onPress={handleBack} className="p-1 -ml-1">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-base font-bold text-[#0F172A]">Health Conditions</Text>

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving || !hasChanges}
          className="px-4 py-1.5 rounded-xl"
          style={{
            backgroundColor: hasChanges ? "#6B8F71" : "transparent",
            opacity: saving ? 0.6 : 1,
          }}
        >
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text
              className="text-sm font-semibold"
              style={{ color: hasChanges ? "#fff" : "#CBD5E1" }}
            >
              Save
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 48 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Summary banner ── */}
          {totalEntries > 0 && (
            <View className="mt-5 bg-white rounded-2xl px-4 py-3.5 border border-[#F1F5F9] flex-row flex-wrap gap-y-2">
              <SummaryPill
                label="conditions"
                count={form.preexisting_conditions.length}
                color="#B05C6E"
                bg="#F5E0E8"
              />
              <SummaryPill
                label="allergies"
                count={form.allergies.length}
                color="#C17B4E"
                bg="#F5EBE0"
              />
              <SummaryPill
                label="prev. conditions"
                count={form.previous_pregnancy_conditions.length}
                color="#6B7FD4"
                bg="#EEF0FB"
              />
            </View>
          )}

          {/* ── Blood group ── */}
          <SectionLabel
            label="Blood Group"
            sub="Required for emergency medical care during pregnancy."
          />
          {bloodGroupError ? (
            <Text className="text-xs mb-2 ml-1" style={{ color: "#F87171" }}>
              {bloodGroupError}
            </Text>
          ) : null}
          <BloodGroupSelector
            value={form.blood_group}
            onChange={(v) => {
              setBloodGroupError(null);
              updateField("blood_group", v);
            }}
          />

          {/* ── Pre-existing conditions ── */}
          <SectionLabel
            label="Pre-existing Conditions"
            sub="Medical conditions you had before or during pregnancy."
          />
          <TagInput
            label="Conditions"
            hint="Tap a suggestion or type your own, then press Add."
            tags={form.preexisting_conditions}
            suggestions={COMMON_CONDITIONS}
            onAdd={(t) => addTag("preexisting_conditions", t)}
            onRemove={(t) => removeTag("preexisting_conditions", t)}
            placeholder="e.g. Hypothyroidism…"
            icon="medkit-outline"
          />

          {/* ── Allergies ── */}
          <SectionLabel
            label="Medication & Other Allergies"
            sub="Non-food allergies e.g. penicillin, latex."
          />
          <TagInput
            label="Allergies"
            tags={form.allergies}
            suggestions={COMMON_ALLERGIES}
            onAdd={(t) => addTag("allergies", t)}
            onRemove={(t) => removeTag("allergies", t)}
            placeholder="e.g. Penicillin…"
            icon="alert-circle-outline"
          />

          {/* ── Previous pregnancy conditions ── */}
          <SectionLabel
            label="Previous Pregnancy Conditions"
            sub="Leave empty if this is your first pregnancy."
          />
          <TagInput
            label="Previous Conditions"
            tags={form.previous_pregnancy_conditions}
            suggestions={COMMON_PREV_CONDITIONS}
            onAdd={(t) => addTag("previous_pregnancy_conditions", t)}
            onRemove={(t) => removeTag("previous_pregnancy_conditions", t)}
            placeholder="e.g. Preeclampsia…"
            icon="time-outline"
          />

          {/* ── Save button ── */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={saving || !hasChanges}
            activeOpacity={0.85}
            className="mt-6 py-4 rounded-2xl items-center"
            style={{
              backgroundColor: hasChanges ? "#6B8F71" : "#F1F5F9",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? (
              <ActivityIndicator color={hasChanges ? "#fff" : "#CBD5E1"} />
            ) : (
              <Text
                className="text-base font-semibold"
                style={{ color: hasChanges ? "#fff" : "#CBD5E1" }}
              >
                {hasChanges ? "Save Changes" : "No Changes"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Disclaimer */}
          <View className="flex-row items-start gap-2 mt-4 px-1">
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color="#94A3B8"
              style={{ marginTop: 1 }}
            />
            <Text className="text-xs text-[#94A3B8] flex-1 leading-4">
              This information is used only to personalise your MamaCare AI experience and is never shared with third parties.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}