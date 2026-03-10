import { View, Text, Image, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function Onboarding2() {
  return (
    <View className="flex-1 bg-background px-6 pt-14">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-6">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-lg font-semibold text-[#0F172A]">
          MamaCare AI
        </Text>

        <View style={{ width: 24 }} />
      </View>

      {/* Image */}
      <Image
        source={require("../../assets/img/onboarding2.png")}
        className="w-full h-[360px] rounded-2xl mb-10"
        resizeMode="cover"
      />

      {/* Title */}
      <Text className="text-3xl font-bold text-[#0F172A] text-center mb-4">
        Eat Smarter for You &{"\n"}Your Baby
      </Text>

      {/* Description */}
      <Text className="text-[#475569] text-center text-base leading-6 mb-8">
        Get personalized meal suggestions using locally available Kenyan foods.
      </Text>

      {/* Progress Indicators */}
      <View className="flex-row justify-center mb-10 space-x-2">
        <View className="w-2 h-2 bg-gray-300 rounded-full" />
        <View className="w-6 h-2 bg-[#6B8F71] rounded-full" />
        <View className="w-2 h-2 bg-gray-300 rounded-full" />
      </View>

      {/* Next Button */}
      <TouchableOpacity
        className="bg-[#6B8F71] py-4 rounded-xl items-center mb-4"
        onPress={() => router.push("/onboarding/Onboarding-3")}
      >
        <Text className="text-white text-lg font-semibold">Next ›</Text>
      </TouchableOpacity>

      {/* Skip */}
      <TouchableOpacity onPress={() => router.replace("/auth/Signup")}>
        <Text className="text-center text-[#64748B]">Skip onboarding</Text>
      </TouchableOpacity>
    </View>
  );
}
