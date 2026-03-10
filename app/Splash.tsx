import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { router } from "expo-router";

export default function Splash() {
   useEffect(() => {
     const timer = setTimeout(() => {
       router.replace("/onboarding/Onboarding-1");
     }, 3000);

     return () => clearTimeout(timer);
   }, []);
  return (
    <View className="flex-1 bg-background items-center justify-center px-8">
      {/* Icon */}
      <View className="w-28 h-28 rounded-full bg-[#E5E7E1] items-center justify-center mb-8">
        <Ionicons name="heart" size={48} color="#6B8F71" />
      </View>

      {/* Title */}
      <Text className="text-6xl font-extrabold text-[#0F172A] mb-4">
        MamaCare AI
      </Text>

      {/* Divider */}
      <View className="w-16 h-1 bg-[#9FB7A6] rounded-full mb-6" />

      {/* Subtitle */}
      <Text className="text-[#6B8F71] text-center text-lg font-semibold mb-3">
        PRENATAL RISK MONITORING & SMART NUTRITION
      </Text>

      {/* Description */}
      <Text className="text-[#475569] text-center text-base leading-6 mb-16">
        Warm, calm, and nurturing care for you{"\n"}
        and your baby
      </Text>

      {/* Loading dots */}
      <View className="flex-row space-x-2 mb-3">
        <View className="w-2.5 h-2.5 bg-[#9FB7A6] rounded-full" />
        <View className="w-2.5 h-2.5 bg-[#D1D5DB] rounded-full" />
        <View className="w-2.5 h-2.5 bg-[#D1D5DB] rounded-full" />
      </View>

      {/* Loading text */}
      <Text className="text-[#94A3B8] tracking-widest text-xs">
        LOADING EXPERIENCE
      </Text>
    </View>
  );
}
