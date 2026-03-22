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

type GenderType = "female" | "male" | "other" | "prefer_not_to_say";

type ProfileForm = {
  full_name: string;
  email: string;
  phone: string;
  age: string;
  location: string;
  gender: GenderType;
};

type FormErrors = Partial<Record<keyof ProfileForm, string>>;

// ── Constants ─────────────────────────────────────────────────────────────────

const GENDER_OPTIONS: { value: GenderType; label: string }[] = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  return (
    <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] px-1 mb-2 mt-5">
      {label}
    </Text>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  autoCapitalize = "sentences",
  editable = true,
  error,
  icon,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words";
  editable?: boolean;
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
          borderColor: error
            ? "#F87171"
            : focused
            ? "#6B8F71"
            : "#F1F5F9",
          shadowColor: focused ? "#6B8F71" : "#0F172A",
          shadowOffset: { width: 0, height: focused ? 2 : 1 },
          shadowOpacity: focused ? 0.12 : 0.04,
          shadowRadius: focused ? 8 : 4,
          elevation: focused ? 3 : 1,
          opacity: editable ? 1 : 0.55,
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
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="flex-1 text-sm text-[#0F172A] py-3.5"
          style={{ fontFamily: "Inter" }}
        />
        {!editable && (
          <Ionicons name="lock-closed-outline" size={14} color="#CBD5E1" />
        )}
      </View>
      {error ? (
        <Text className="text-xs mt-1 ml-1" style={{ color: "#F87171" }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function GenderSelector({
  value,
  onChange,
}: {
  value: GenderType;
  onChange: (v: GenderType) => void;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {GENDER_OPTIONS.map((opt) => {
        const selected = value === opt.value;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            className="px-4 py-2.5 rounded-xl border"
            style={{
              backgroundColor: selected ? "#EDF4EE" : "#FFFFFF",
              borderColor: selected ? "#6B8F71" : "#F1F5F9",
              borderWidth: 1.5,
            }}
          >
            <Text
              className="text-xs font-semibold"
              style={{ color: selected ? "#6B8F71" : "#94A3B8" }}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function EditInfo() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [form, setForm] = useState<ProfileForm>({
    full_name: "",
    email: "",
    phone: "",
    age: "",
    location: "",
    gender: "female",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [original, setOriginal] = useState<ProfileForm | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    if (!user?.id) { setLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, email, phone, age, location, gender")
        .eq("id", user.id)
        .single();

      if (error) throw error;

      const loaded: ProfileForm = {
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        age: data.age ? String(data.age) : "",
        location: data.location || "",
        gender: (data.gender as GenderType) || "female",
      };

      setForm(loaded);
      setOriginal(loaded);
    } catch (err: any) {
      console.error("Failed to load profile:", err.message);
      Alert.alert("Error", "Could not load your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function update<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      setHasChanges(JSON.stringify(updated) !== JSON.stringify(original));
      return updated;
    });
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const e: FormErrors = {};

    if (!form.full_name.trim()) {
      e.full_name = "Full name is required.";
    } else if (form.full_name.trim().length < 2) {
      e.full_name = "Name must be at least 2 characters.";
    }

    if (form.age) {
      const ageNum = parseInt(form.age);
      if (isNaN(ageNum) || ageNum < 10 || ageNum > 80) {
        e.age = "Please enter a valid age (10–80).";
      }
    }

    if (form.phone && form.phone.length < 7) {
      e.phone = "Please enter a valid phone number.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    if (!user?.id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name.trim(),
          phone: form.phone.trim() || null,
          age: form.age ? parseInt(form.age) : null,
          location: form.location.trim() || null,
          gender: form.gender,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      setOriginal(form);
      setHasChanges(false);
      Alert.alert("Saved", "Your profile has been updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      console.error("Failed to save profile:", err.message);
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

  // ── Loading ──

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#6B8F71" size="large" />
        <Text className="text-sm text-[#94A3B8] mt-3">Loading your info…</Text>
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

        <Text className="text-base font-bold text-[#0F172A]">Edit Personal Info</Text>

        {/* Save button in header */}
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
          {/* ── Avatar initials ── */}
          <View className="items-center py-6">
            <View
              className="w-20 h-20 rounded-full items-center justify-center mb-3"
              style={{ backgroundColor: "#C9B99A" }}
            >
              <Text className="text-2xl font-bold text-white">
                {form.full_name ? getInitials(form.full_name) : "?"}
              </Text>
            </View>
            <Text className="text-base font-bold text-[#0F172A]">
              {form.full_name || "Your Name"}
            </Text>
            <Text className="text-xs text-[#94A3B8] mt-0.5">{form.email}</Text>
          </View>

          {/* ── Basic info ── */}
          <SectionLabel label="Basic Info" />

          <Field
            label="Full Name"
            value={form.full_name}
            onChangeText={(v) => update("full_name", v)}
            placeholder="Your full name"
            autoCapitalize="words"
            icon="person-outline"
            error={errors.full_name}
          />

          <Field
            label="Email"
            value={form.email}
            onChangeText={() => {}}
            placeholder="your@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={false}
            icon="mail-outline"
          />

          {/* ── Contact ── */}
          <SectionLabel label="Contact" />

          <Field
            label="Phone Number"
            value={form.phone}
            onChangeText={(v) => update("phone", v)}
            placeholder="+254 712 345 678"
            keyboardType="phone-pad"
            autoCapitalize="none"
            icon="call-outline"
            error={errors.phone}
          />

          <Field
            label="Location"
            value={form.location}
            onChangeText={(v) => update("location", v)}
            placeholder="e.g. Nairobi, Kenya"
            autoCapitalize="words"
            icon="location-outline"
          />

          {/* ── Personal details ── */}
          <SectionLabel label="Personal Details" />

          <Field
            label="Age"
            value={form.age}
            onChangeText={(v) => update("age", v)}
            placeholder="e.g. 28"
            keyboardType="numeric"
            autoCapitalize="none"
            icon="calendar-outline"
            error={errors.age}
          />

          {/* Gender */}
          <View className="mb-3">
            <Text className="text-xs font-medium text-[#64748B] mb-2 ml-1">Gender</Text>
            <GenderSelector
              value={form.gender}
              onChange={(v) => update("gender", v)}
            />
          </View>

          {/* ── Save button (bottom) ── */}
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

          {/* Note about email */}
          <View className="flex-row items-start gap-2 mt-4 px-1">
            <Ionicons name="information-circle-outline" size={14} color="#94A3B8" style={{ marginTop: 1 }} />
            <Text className="text-xs text-[#94A3B8] flex-1 leading-4">
              Email cannot be changed here. Contact support if you need to update your email address.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}