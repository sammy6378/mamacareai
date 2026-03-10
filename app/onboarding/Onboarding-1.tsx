import { router } from "expo-router";
import { View, Text, Image, TouchableOpacity } from "react-native";

export default function Onboarding1() {
  return (
    <View className="flex-1 bg-background px-6 pt-14">
      {/* Top Bar */}
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-[#6B8F71] text-lg font-semibold">
          MamaCare AI
        </Text>

        <TouchableOpacity onPress={() => router.replace("/auth/Signup")}>
          <Text className="text-[#6B8F71] text-base">Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Image */}
      <Image
        source={require("../../assets/img/onboarding1.png")}
        className="w-full h-[380px] rounded-2xl mb-10"
        resizeMode="cover"
      />

      {/* Title */}
      <Text className="text-3xl font-bold text-[#0F172A] text-center mb-4">
        Understand Your{"\n"}Body Every Day
      </Text>

      {/* Description */}
      <Text className="text-[#475569] text-center text-base leading-6 mb-8">
        Log your daily symptoms and let MamaCare AI help identify early warning
        signs.
      </Text>

      {/* Progress Dots */}
      <View className="flex-row justify-center mb-10 space-x-2">
        <View className="w-6 h-2 bg-[#6B8F71] rounded-full" />
        <View className="w-2 h-2 bg-gray-300 rounded-full" />
        <View className="w-2 h-2 bg-gray-300 rounded-full" />
      </View>

      {/* Next Button */}
      <TouchableOpacity
        className="bg-[#6B8F71] py-4 rounded-xl items-center mb-6"
        onPress={() => router.replace("/onboarding/Onboarding-2")}
      >
        <Text className="text-white text-lg font-semibold">Next →</Text>
      </TouchableOpacity>

      {/* Privacy Note */}
      <Text className="text-center text-[#94A3B8] text-xs">
        Your health data is private and encrypted.
      </Text>
    </View>
  );
}
