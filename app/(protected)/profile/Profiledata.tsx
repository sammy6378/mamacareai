// app/(protected)/onboarding/profile.tsx

import { useOnboardingStore } from "@/store/store";
import {
  UserProfileInput,
  UserProfileSchema,
} from "@/lib/validations";
import { updateProfile } from "@/services/profileService";
import { useAuth } from "@/context/authContext";
import Input from "@/components/ui/Input";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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

  // pull draft + setter from store
  const draft = useOnboardingStore((s) => s.profile);
  const setProfile = useOnboardingStore((s) => s.setProfile);
  const goNext = useOnboardingStore((s) => s.goNext);

  // read-only values from Supabase auth
  const email = user?.email ?? "";
  const fullName = user?.user_metadata?.full_name ?? "";

  // ── Form ────────────────────────────────────────────────────────
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserProfileInput>({
    resolver: zodResolver(UserProfileSchema),
    defaultValues: {
      email,
      full_name: fullName,
      age: draft.age ?? undefined,
      phone: draft.phone ?? "",
      location: draft.location ?? "",
      gender: draft.gender ?? "female",
    },
  });

  // ── Submit ───────────────────────────────────────────────────────
  const onSubmit = async (data: UserProfileInput) => {
    try {
      // 1. persist to store so next screens can access it
      setProfile(data);

      // 2. write step 1 to Supabase immediately
      if (user?.id) {
        await updateProfile(user.id, {
          age: data.age,
          phone: data.phone,
          location: data.location,
          gender: data.gender,
          email: "",
          full_name: ""
        });
      }

      // 3. advance store step + navigate
      goNext();
      router.push("/(protected)/profile/pregnancyJourney");
    } catch (err: any) {
      Alert.alert(
        "Error",
        err.message ?? "Failed to save profile. Please try again.",
      );
    }
  };

  // ── UI ───────────────────────────────────────────────────────────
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

          {/* ── Read-only: Full Name ─────────────────────────────── */}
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

          {/* ── Read-only: Email ─────────────────────────────────── */}
          <View className="mb-5">
            <Text className="text-sm font-medium text-[#0F172A] mb-2">
              Email Address
            </Text>
            <View className="flex-row items-center bg-[#EEECEA] border border-[#E2E0DA] rounded-xl px-4 h-14">
              <Text className="flex-1 text-[#0F172A] text-base">{email}</Text>
              <Ionicons name="lock-closed-outline" size={16} color="#CBD5E1" />
            </View>
          </View>

          {/* ── Age ─────────────────────────────────────────────── */}
          <Controller
            control={control}
            name="age"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Age"
                placeholder="e.g. 28"
                keyboardType="number-pad"
                value={value !== undefined ? String(value) : ""}
                onChangeText={(v) => onChange(v ? parseInt(v, 10) : undefined)}
                error={errors.age?.message}
              />
            )}
          />

          {/* ── Phone ───────────────────────────────────────────── */}
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Phone Number"
                placeholder="+254 712 345 678"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
              />
            )}
          />

          {/* ── Location ────────────────────────────────────────── */}
          <Controller
            control={control}
            name="location"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Location"
                placeholder="e.g. Nairobi, Kenya"
                icon="location-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.location?.message}
              />
            )}
          />

          {/* ── Continue ────────────────────────────────────────── */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-2"
            activeOpacity={0.85}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-semibold">
                Continue →
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
