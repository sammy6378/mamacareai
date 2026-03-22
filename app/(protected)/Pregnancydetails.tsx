import { supabase } from "@/config/superbase";
import { useAuth } from "@/context/authContext";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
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

type PregnancyStage = "pregnant" | "postpartum" | "trying_to_conceive" | "not_pregnant";
type TrimesterType = "first" | "second" | "third";

type PregnancyForm = {
  pregnancy_stage: PregnancyStage | null;
  trimester: TrimesterType | null;
  current_week_of_pregnancy: string;
  due_date: string;
  total_pregnancies: string;
  first_pregnancy: boolean;
};

type FormErrors = Partial<Record<keyof PregnancyForm, string>>;

// ── Constants ─────────────────────────────────────────────────────────────────

const PREGNANCY_STAGES: { value: PregnancyStage; label: string; icon: string; sub: string }[] = [
  { value: "pregnant", label: "Currently Pregnant", icon: "🤰", sub: "Expecting a baby" },
  { value: "trying_to_conceive", label: "Trying to Conceive", icon: "🌱", sub: "On the journey" },
  { value: "postpartum", label: "Postpartum", icon: "👶", sub: "Recently gave birth" },
  { value: "not_pregnant", label: "Not Pregnant", icon: "💚", sub: "General wellness" },
];

const TRIMESTERS: { value: TrimesterType; label: string; weeks: string; color: string; bg: string }[] = [
  { value: "first", label: "First", weeks: "Weeks 1–12", color: "#6B8F71", bg: "#EDF4EE" },
  { value: "second", label: "Second", weeks: "Weeks 13–26", color: "#6B7FD4", bg: "#EEF0FB" },
  { value: "third", label: "Third", weeks: "Weeks 27–40", color: "#D4842A", bg: "#FEF6EC" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function getTrimesterFromWeek(week: number): TrimesterType {
  if (week <= 12) return "first";
  if (week <= 26) return "second";
  return "third";
}

function formatDateForInput(dateStr: string | null): string {
  if (!dateStr) return "";
  // Converts "2026-04-16" → "16/04/2026" for display
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function parseDateToISO(display: string): string | null {
  // Accepts DD/MM/YYYY or YYYY-MM-DD
  if (!display.trim()) return null;
  if (display.includes("/")) {
    const parts = display.split("/");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
    }
  }
  return display; // already ISO
}

function getWeeksLeft(week: number): number {
  return Math.max(0, 40 - week);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  return (
    <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] px-1 mb-2 mt-5">
      {label}
    </Text>
  );
}

function StageCard({
  stage,
  selected,
  onPress,
}: {
  stage: (typeof PREGNANCY_STAGES)[number];
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex-row items-center p-4 rounded-2xl mb-2.5 border"
      style={{
        backgroundColor: selected ? "#EDF4EE" : "#FFFFFF",
        borderColor: selected ? "#6B8F71" : "#F1F5F9",
        borderWidth: 1.5,
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: selected ? 2 : 1 },
        shadowOpacity: selected ? 0.08 : 0.03,
        shadowRadius: selected ? 8 : 4,
        elevation: selected ? 2 : 1,
      }}
    >
      <Text style={{ fontSize: 28, marginRight: 14 }}>{stage.icon}</Text>
      <View className="flex-1">
        <Text
          className="text-sm font-semibold"
          style={{ color: selected ? "#2D4A35" : "#0F172A" }}
        >
          {stage.label}
        </Text>
        <Text className="text-xs text-[#94A3B8] mt-0.5">{stage.sub}</Text>
      </View>
      <View
        className="w-5 h-5 rounded-full border-2 items-center justify-center"
        style={{ borderColor: selected ? "#6B8F71" : "#CBD5E1" }}
      >
        {selected && (
          <View className="w-2.5 h-2.5 rounded-full bg-[#6B8F71]" />
        )}
      </View>
    </TouchableOpacity>
  );
}

function TrimesterSelector({
  value,
  onChange,
}: {
  value: TrimesterType | null;
  onChange: (v: TrimesterType) => void;
}) {
  return (
    <View className="flex-row gap-2">
      {TRIMESTERS.map((t) => {
        const selected = value === t.value;
        return (
          <TouchableOpacity
            key={t.value}
            onPress={() => onChange(t.value)}
            className="flex-1 items-center py-3 rounded-2xl border"
            style={{
              backgroundColor: selected ? t.bg : "#FFFFFF",
              borderColor: selected ? t.color : "#F1F5F9",
              borderWidth: 1.5,
            }}
          >
            <Text
              className="text-sm font-bold"
              style={{ color: selected ? t.color : "#CBD5E1" }}
            >
              {t.label}
            </Text>
            <Text
              className="text-[10px] mt-0.5"
              style={{ color: selected ? t.color + "CC" : "#CBD5E1" }}
            >
              {t.weeks}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function WeekSlider({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const week = parseInt(value) || 0;
  const pct = Math.round((week / 40) * 100);
  const trimester = week > 0 ? getTrimesterFromWeek(week) : null;
  const trimesterColor =
    trimester === "first"
      ? "#6B8F71"
      : trimester === "second"
      ? "#6B7FD4"
      : "#D4842A";

  return (
    <View>
      {/* Number input + display */}
      <View className="flex-row items-center gap-3 mb-3">
        <View
          className="flex-row items-center bg-white rounded-2xl px-4 flex-1 border"
          style={{ borderColor: "#F1F5F9", borderWidth: 1.5 }}
        >
          <Ionicons name="calendar-outline" size={16} color="#CBD5E1" style={{ marginRight: 10 }} />
          <TextInput
            value={value}
            onChangeText={(v) => {
              const n = parseInt(v);
              if (!v || (n >= 1 && n <= 42)) onChange(v);
            }}
            placeholder="e.g. 20"
            placeholderTextColor="#CBD5E1"
            keyboardType="numeric"
            className="flex-1 text-sm text-[#0F172A] py-3.5"
            maxLength={2}
          />
          <Text className="text-xs text-[#94A3B8]">/ 40 wks</Text>
        </View>

        {week > 0 && (
          <View
            className="px-3 py-2 rounded-xl items-center"
            style={{ backgroundColor: trimesterColor + "18", minWidth: 72 }}
          >
            <Text className="text-xs font-bold" style={{ color: trimesterColor }}>
              {pct}%
            </Text>
            <Text className="text-[10px]" style={{ color: trimesterColor + "CC" }}>
              complete
            </Text>
          </View>
        )}
      </View>

      {/* Progress bar */}
      {week > 0 && (
        <View>
          <View className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden mb-1.5">
            <View
              className="h-2 rounded-full"
              style={{
                width: `${pct}%`,
                backgroundColor: trimesterColor,
              }}
            />
          </View>
          <View className="flex-row justify-between">
            <Text className="text-[10px] text-[#94A3B8]">Week 1</Text>
            <Text className="text-[10px] font-medium" style={{ color: trimesterColor }}>
              {getWeeksLeft(week)} weeks left
            </Text>
            <Text className="text-[10px] text-[#94A3B8]">Week 40</Text>
          </View>
        </View>
      )}
    </View>
  );
}

function DateField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  icon,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  error?: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View className="mb-3">
      <Text className="text-xs font-medium text-[#64748B] mb-1.5 ml-1">{label}</Text>
      <View
        className="flex-row items-center bg-white rounded-2xl px-4"
        style={{
          borderWidth: 1.5,
          borderColor: error ? "#F87171" : focused ? "#6B8F71" : "#F1F5F9",
          shadowColor: focused ? "#6B8F71" : "#0F172A",
          shadowOffset: { width: 0, height: focused ? 2 : 1 },
          shadowOpacity: focused ? 0.12 : 0.04,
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
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="flex-1 text-sm text-[#0F172A] py-3.5"
        />
      </View>
      {error ? (
        <Text className="text-xs mt-1 ml-1" style={{ color: "#F87171" }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function ToggleRow({
  label,
  sub,
  value,
  onChange,
}: {
  label: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      activeOpacity={0.8}
      className="flex-row items-center justify-between bg-white rounded-2xl px-4 py-4 border mb-3"
      style={{ borderColor: value ? "#6B8F71" : "#F1F5F9", borderWidth: 1.5 }}
    >
      <View className="flex-1 mr-4">
        <Text className="text-sm font-semibold text-[#0F172A]">{label}</Text>
        <Text className="text-xs text-[#94A3B8] mt-0.5">{sub}</Text>
      </View>
      {/* Toggle switch */}
      <View
        className="w-11 h-6 rounded-full justify-center px-0.5"
        style={{ backgroundColor: value ? "#6B8F71" : "#E2E8F0" }}
      >
        <View
          className="w-5 h-5 rounded-full bg-white"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.15,
            shadowRadius: 2,
            elevation: 2,
            transform: [{ translateX: value ? 20 : 0 }],
          }}
        />
      </View>
    </TouchableOpacity>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function PregnancyDetails() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [form, setForm] = useState<PregnancyForm>({
    pregnancy_stage: null,
    trimester: null,
    current_week_of_pregnancy: "",
    due_date: "",
    total_pregnancies: "",
    first_pregnancy: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [original, setOriginal] = useState<PregnancyForm | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    if (!user?.id) { setLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "pregnancy_stage, trimester, current_week_of_pregnancy, due_date, total_pregnancies, first_pregnancy"
        )
        .eq("id", user.id)
        .single();

      if (error) throw error;

      const loaded: PregnancyForm = {
        pregnancy_stage: (data.pregnancy_stage as PregnancyStage) || null,
        trimester: (data.trimester as TrimesterType) || null,
        current_week_of_pregnancy: data.current_week_of_pregnancy
          ? String(data.current_week_of_pregnancy)
          : "",
        due_date: formatDateForInput(data.due_date),
        total_pregnancies: data.total_pregnancies ? String(data.total_pregnancies) : "",
        first_pregnancy: data.first_pregnancy ?? false,
      };

      setForm(loaded);
      setOriginal(loaded);
    } catch (err: any) {
      console.error("Failed to load pregnancy details:", err.message);
      Alert.alert("Error", "Could not load your pregnancy details.");
    } finally {
      setLoading(false);
    }
  }

  function update<K extends keyof PregnancyForm>(key: K, value: PregnancyForm[K]) {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };

      // Auto-set trimester when week changes
      if (key === "current_week_of_pregnancy" && typeof value === "string") {
        const w = parseInt(value);
        if (!isNaN(w) && w >= 1 && w <= 40) {
          updated.trimester = getTrimesterFromWeek(w);
        }
      }

      // Auto-clear trimester / week fields if stage is not pregnant
      if (key === "pregnancy_stage" && value !== "pregnant") {
        updated.trimester = null;
        updated.current_week_of_pregnancy = "";
        updated.due_date = "";
      }

      // first_pregnancy toggle clears total_pregnancies
      if (key === "first_pregnancy" && value === true) {
        updated.total_pregnancies = "1";
      }

      setHasChanges(JSON.stringify(updated) !== JSON.stringify(original));
      return updated;
    });
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const e: FormErrors = {};

    if (!form.pregnancy_stage) {
      e.pregnancy_stage = "Please select your pregnancy stage.";
    }

    if (form.pregnancy_stage === "pregnant") {
      if (!form.current_week_of_pregnancy) {
        e.current_week_of_pregnancy = "Please enter your current week.";
      } else {
        const w = parseInt(form.current_week_of_pregnancy);
        if (isNaN(w) || w < 1 || w > 42) {
          e.current_week_of_pregnancy = "Week must be between 1 and 42.";
        }
      }
    }

    if (form.total_pregnancies) {
      const n = parseInt(form.total_pregnancies);
      if (isNaN(n) || n < 1) {
        e.total_pregnancies = "Must be at least 1.";
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    if (!user?.id) return;

    setSaving(true);
    try {
      const isoDate = parseDateToISO(form.due_date);

      const { error } = await supabase
        .from("profiles")
        .update({
          pregnancy_stage: form.pregnancy_stage,
          trimester: form.trimester,
          current_week_of_pregnancy: form.current_week_of_pregnancy
            ? parseInt(form.current_week_of_pregnancy)
            : null,
          due_date: isoDate,
          total_pregnancies: form.total_pregnancies
            ? parseInt(form.total_pregnancies)
            : null,
          first_pregnancy: form.first_pregnancy,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      setOriginal(form);
      setHasChanges(false);
      Alert.alert("Saved", "Your pregnancy details have been updated.", [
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

  const isPregnant = form.pregnancy_stage === "pregnant";

  // ── Loading ──

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#6B8F71" size="large" />
        <Text className="text-sm text-[#94A3B8] mt-3">Loading pregnancy details…</Text>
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

        <Text className="text-base font-bold text-[#0F172A]">Pregnancy Details</Text>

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
          {/* ── Hero summary card (only when pregnant) ── */}
          {isPregnant && form.current_week_of_pregnancy ? (
            <View
              className="mt-5 rounded-3xl p-5 mb-2"
              style={{ backgroundColor: "#2D4A35" }}
            >
              <Text className="text-xs font-semibold uppercase tracking-widest text-white/60 mb-1">
                {TRIMESTERS.find((t) => t.value === form.trimester)?.label ?? ""} Trimester
              </Text>
              <View className="flex-row items-end mb-3">
                <Text className="text-5xl font-bold text-white leading-none">
                  {form.current_week_of_pregnancy}
                </Text>
                <Text className="text-base text-white/50 mb-1 ml-1">/ 40 weeks</Text>
              </View>
              <View className="h-1.5 rounded-full overflow-hidden mb-2" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                <View
                  className="h-1.5 rounded-full"
                  style={{
                    width: `${Math.round((parseInt(form.current_week_of_pregnancy) / 40) * 100)}%`,
                    backgroundColor: "#A8D5B0",
                  }}
                />
              </View>
              {form.due_date ? (
                <Text className="text-xs text-white/60 mt-1">Due {form.due_date}</Text>
              ) : null}
            </View>
          ) : null}

          {/* ── Stage selection ── */}
          <SectionLabel label="Pregnancy Stage" />
          {errors.pregnancy_stage ? (
            <Text className="text-xs mb-2 ml-1" style={{ color: "#F87171" }}>
              {errors.pregnancy_stage}
            </Text>
          ) : null}
          {PREGNANCY_STAGES.map((stage) => (
            <StageCard
              key={stage.value}
              stage={stage}
              selected={form.pregnancy_stage === stage.value}
              onPress={() => update("pregnancy_stage", stage.value)}
            />
          ))}

          {/* ── Pregnant-only fields ── */}
          {isPregnant && (
            <>
              <SectionLabel label="Current Week" />
              {errors.current_week_of_pregnancy ? (
                <Text className="text-xs mb-2 ml-1" style={{ color: "#F87171" }}>
                  {errors.current_week_of_pregnancy}
                </Text>
              ) : null}
              <WeekSlider
                value={form.current_week_of_pregnancy}
                onChange={(v) => update("current_week_of_pregnancy", v)}
              />

              <SectionLabel label="Trimester" />
              <TrimesterSelector
                value={form.trimester}
                onChange={(v) => update("trimester", v)}
              />

              <SectionLabel label="Due Date" />
              <DateField
                label="Expected Due Date"
                value={form.due_date}
                onChangeText={(v) => update("due_date", v)}
                placeholder="DD/MM/YYYY"
                icon="calendar-outline"
                error={errors.due_date}
              />
            </>
          )}

          {/* ── Pregnancy history ── */}
          <SectionLabel label="Pregnancy History" />

          <ToggleRow
            label="First Pregnancy"
            sub="This is my first time being pregnant"
            value={form.first_pregnancy}
            onChange={(v) => update("first_pregnancy", v)}
          />

          <DateField
            label="Total Pregnancies (including this one)"
            value={form.total_pregnancies}
            onChangeText={(v) => update("total_pregnancies", v)}
            placeholder="e.g. 2"
            icon="layers-outline"
            error={errors.total_pregnancies}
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
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}