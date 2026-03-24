import { useState } from "react";
import { router } from "expo-router";
import { View, Text, Image, TouchableOpacity, Dimensions } from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get("window");

const SIDE_PADDING = 24;
const CARD_WIDTH = width - SIDE_PADDING * 2;

const slides = [
  {
    id: "1",
    image: require("../../assets/img/onboarding1.png"),
    title: "Understand Your\nBody Every Day",
    description:
      "Log your daily symptoms and let MamaCare AI help identify early warning signs.",
  },
  {
    id: "2",
    image: require("../../assets/img/onboarding2.png"),
    title: "Eat Smarter for You &\nYour Baby",
    description:
      "Get personalized meal suggestions using locally available Kenyan foods.",
  },
  {
    id: "3",
    image: require("../../assets/img/onboarding3.png"),
    title: "Track Your Baby's\nDevelopment Milestones",
    description:
      "Monitor growth, get weekly insights, and receive alerts for important milestones.",
  },
];

export default function Onboarding() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <View className="flex-1 bg-background pt-14">
      {/* App Title */}
      <View className="items-center px-6 mb-6">
        <Text className="text-[#6B8F71] text-lg font-semibold">
          MamaCare AI
        </Text>
      </View>

      {/* Carousel */}
      <View style={{ paddingLeft: SIDE_PADDING }}>
        <Carousel
          width={CARD_WIDTH}
          height={420}
          style={{ width: CARD_WIDTH }}
          data={slides}
          autoPlay
          autoPlayInterval={3500}
          scrollAnimationDuration={800}
          loop
          onSnapToItem={(index) => setActiveIndex(index)}
          renderItem={({ item }) => (
            <View
              style={{ width: CARD_WIDTH }}
              className="items-center justify-center"
            >
              <Image
                source={item.image}
                style={{ width: "100%", height: 260 }}
                resizeMode="contain"
                className="mb-6"
              />

              <Text className="text-3xl font-bold text-[#0F172A] text-center mb-4">
                {item.title}
              </Text>

              <Text className="text-[#475569] text-center text-base leading-6">
                {item.description}
              </Text>
            </View>
          )}
        />
      </View>

      {/* Progress Indicators */}
      <View className="flex-row justify-center mt-6 mb-8">
        {slides.map((_, i) => (
          <View
            key={i}
            style={{
              width: i === activeIndex ? 20 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === activeIndex ? "#6B8F71" : "#D1D5DB",
              marginHorizontal: 4,
            }}
          />
        ))}
      </View>

      {/* Buttons */}
      <View className="px-6 mb-8 gap-3">
        <TouchableOpacity
          className="bg-[#6B8F71] py-4 rounded-xl items-center"
          onPress={() => router.replace("/auth/Signup")}
        >
          <Text className="text-white text-lg font-semibold">Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="border border-[#6B8F71] py-4 rounded-xl items-center"
          onPress={() => router.replace("/auth/Signin")}
        >
          <Text className="text-[#6B8F71] text-lg font-semibold">Sign In</Text>
        </TouchableOpacity>
      </View>

      {/* Privacy Note */}
      <Text className="text-center text-[#94A3B8] text-xs mb-6">
        Your health data is private and encrypted.
      </Text>
    </View>
  );
}
