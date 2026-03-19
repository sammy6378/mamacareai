import type { UserProfile } from "@/components/types/all_types";
import Input from "@/components/ui/Input";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import { useAuth } from "@/context/authContent";
import { updateProfile } from "@/services/profileService";
import { useOnboardingStore } from "@/store/onboarding";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileSetup() {
  const { user } = useAuth();
  const {
    profile,
    updateProfile: updateStoreProfile,
  } = useOnboardingStore();

  const [form, setForm] = useState<Omit<UserProfile, "email" | "full_name">>({
    age: profile.age || null,
    phone: profile.phone || "",
    location: profile.location || "",
    gender: profile.gender || "female",
    phone_verified: profile.phone_verified || false,
    email_verified: profile.email_verified || false,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof form, string>>
  >({});

  const [loading, setLoading] = useState(false);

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

  async function handleNext() {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      // Update Zustand store
      updateStoreProfile("age", form.age);
      updateStoreProfile("phone", form.phone);
      updateStoreProfile("location", form.location);
      updateStoreProfile("gender", form.gender);

      // Update profile in Supabase (only if user exists)
      if (user?.id) {
        await updateProfile(user.id, {
          age: form.age,
          phone: form.phone,
          location: form.location,
          gender: form.gender,
          phone_verified: form.phone_verified,
          email_verified: form.email_verified,
        });
        console.log("✅ Profile updated in Supabase");
      }

      // Navigate to next step
      router.replace("/(protected)/profile/pregnancyJourney");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", error.message || "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const email = user?.email || profile.email || "";
  const fullName = user?.user_metadata?.full_name || profile.full_name || "";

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
              <Text className="flex-1 text-[#0F172A] text-base">
                {fullName}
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
              <Text className="flex-1 text-[#0F172A] text-base">{email}</Text>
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
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-semibold">Continue →</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
