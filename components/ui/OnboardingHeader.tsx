import { View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { OnboardingStep } from "../types/all_types";

interface OnboardingHeaderProps {
  step: OnboardingStep;
  totalSteps?: number;
  title: string;
  subtitle: string;
}

const STEP_LABELS: Record<number, string> = {
  1: "Your Profile",
  2: "Pregnancy Journey",
  3: "Dietary Preferences",
  4: "Health Conditions",
};

export default function OnboardingHeader({
  step,
  totalSteps = 4,
  title,
  subtitle,
}: OnboardingHeaderProps) {
  return (
    <View className="mb-8">
      {/* Nav row */}
      <View className="flex-row items-center justify-between mb-8">
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-lg font-semibold text-[#0F172A]">
          MamaCare AI
        </Text>

        {/* Step counter pill */}
        <View className="bg-[#E8EFE9] px-3 py-1 rounded-full">
          <Text className="text-xs font-semibold text-[#6B8F71]">
            {step}/{totalSteps}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View className="flex-row space-x-1.5 mb-6">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View
            key={i}
            className="flex-1 h-1.5 rounded-full overflow-hidden bg-[#E2E0DA]"
          >
            {i < step && (
              <View className="absolute inset-0 bg-[#6B8F71] rounded-full" />
            )}
          </View>
        ))}
      </View>

      {/* Step label */}
      <Text className="text-xs font-semibold uppercase tracking-widest text-[#6B8F71] mb-1">
        Step {step} — {STEP_LABELS[step]}
      </Text>

      {/* Title */}
      <Text className="text-2xl font-bold text-[#0F172A] mb-1">{title}</Text>

      {/* Subtitle */}
      <Text className="text-sm text-[#64748B] leading-5">{subtitle}</Text>
    </View>
  );
}
