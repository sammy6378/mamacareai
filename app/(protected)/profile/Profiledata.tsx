import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Input from "@/components/ui/Input";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import { UserProfile } from "@/components/types/all_types";


export default function ProfileSetup() {
  // email & full_name come from auth context — replace with useAuth() hook
  const email = "jane@example.com";
  const full_name = "Jane Doe";

  const [form, setForm] = useState<Omit<UserProfile, "email" | "full_name">>({
    age: null,
    phone: "",
    location: "",
    gender: "female",
    phone_verified: false,
    email_verified: false,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof form, string>>
  >({});

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const e: typeof errors = {};
    if (!form.age || form.age < 10 || form.age > 65)
      e.age = "Please enter a valid age (10–65).";
    if (!form.phone.trim()) e.phone = "Phone number is required.";
    if (!form.location.trim()) e.location = "Location is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    // if (validate()) {
    //   // TODO: persist to onboarding state / context
    // }
    router.replace("/(protected)/profile/Dietarypreferences");
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-14">
          <OnboardingHeader
            step={1}
            title="Tell Us About You"
            subtitle="Help us personalise your MamaCare experience."
          />

          {/* Read-only fields from signup */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-[#0F172A] mb-2">
              Full Name
            </Text>
            <View className="flex-row items-center bg-[#EEECEA] border border-[#E2E0DA] rounded-xl px-4 h-14">
              <Text className="flex-1 text-[#94A3B8] text-base">
                {full_name}
              </Text>
              <Ionicons name="lock-closed-outline" size={16} color="#CBD5E1" />
            </View>
          </View>

          {/* Email + verified badge */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-[#0F172A] mb-2">
              Email Address
            </Text>
            <View className="flex-row items-center bg-[#EEECEA] border border-[#E2E0DA] rounded-xl px-4 h-14">
              <Text className="flex-1 text-[#94A3B8] text-base">{email}</Text>
              <Ionicons name="lock-closed-outline" size={16} color="#CBD5E1" />
            </View>
          </View>

          {/* Age */}
          <Input
            label="Age"
            placeholder="e.g. 28"
            keyboardType="number-pad"
            value={form.age !== null ? String(form.age) : ""}
            onChangeText={(v) => set("age", v ? parseInt(v, 10) : null)}
            error={errors.age}
          />

          {/* Phone */}
            <Input
              label="Phone Number"
              placeholder="+254 712 345 678"
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={(v) => set("phone", v)}
              className="flex-1 border-0 bg-transparent p-0 h-full"
              error={errors.phone}
            />

          {/* Location */}
          <Input
            label="Location"
            placeholder="e.g. Nairobi, Kenya"
            value={form.location}
            onChangeText={(v) => set("location", v)}
            icon="location-outline"
            error={errors.location}
          />
          {/* Next */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-2"
            activeOpacity={0.85}
            onPress={handleNext}
          >
            <Text className="text-white text-lg font-semibold">Continue →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
