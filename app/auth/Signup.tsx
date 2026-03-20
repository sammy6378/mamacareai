import Input from "@/components/ui/Input";
import { signUp } from "@/services/authService";
import { useOnboardingStore } from "@/store/onboarding";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    emailOrPhone?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  // Zustand store
  const setProfile = useOnboardingStore((state) => state.setProfile);
  const setUserId = useOnboardingStore((state) => state.setUserId);

  function validate() {
    const newErrors: typeof errors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = "Email is required.";
    } else if (!emailOrPhone.includes("@")) {
      newErrors.emailOrPhone = "Please enter a valid email.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleCreateAccount() {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      // Sign up user
      const user = await signUp(fullName, emailOrPhone, password);
      console.log("✅ User signed up:", user.id);

      // Store user ID for use in onboarding
      setUserId(user.id);

      // Initialize onboarding store with user data
      setProfile({
        email: user.email || emailOrPhone,
        full_name: fullName,
        age: null,
        phone: "",
        location: "",
        gender: "female",
        phone_verified: false,
        email_verified: false,
      });

      // Navigate to profile setup
      router.replace("/(protected)/profile/Profiledata");
    } catch (error: any) {
      console.error("Signup error:", error);
      Alert.alert("Signup Failed", error.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-14">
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

          {/* Hero illustration */}
          <View className="items-center mb-6">
            <Image
              source={require("../../assets/img/signup2.png")}
              className="w-48 h-48 rounded-2xl"
              resizeMode="cover"
            />
          </View>

          {/* Title & subtitle */}
          <Text className="text-3xl font-bold text-[#0F172A] text-center mb-2">
            Join MamaCare AI
          </Text>
          <Text className="text-[#475569] text-center text-base leading-6 mb-8">
            Empowering your motherhood journey with{"\n"}AI-driven care.
          </Text>

          {/* Form fields */}
          <Input
            label="Full Name"
            placeholder="Jane Doe"
            autoCapitalize="words"
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullName}
          />

          <Input
            label="Email"
            placeholder="example@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={emailOrPhone}
            onChangeText={setEmailOrPhone}
            error={errors.emailOrPhone}
          />

          <Input
            label="Password"
            placeholder="Create a password"
            isPassword
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          <Input
            label="Confirm Password"
            placeholder="Repeat password"
            isPassword
            icon="lock-closed-outline"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
          />

          {/* Create Account CTA */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-2 mb-3"
            activeOpacity={0.85}
            onPress={handleCreateAccount}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-semibold">
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          {/* Log In Instead */}
          <TouchableOpacity
            className="border border-[#6B8F71] py-4 rounded-xl items-center mb-6"
            activeOpacity={0.85}
            onPress={() => router.push("/auth/Signin")}
            disabled={loading}
          >
            <Text className="text-[#6B8F71] text-lg font-semibold">
              Log In Instead
            </Text>
          </TouchableOpacity>

          {/* Privacy badge */}
          <View className="flex-row justify-center items-center mb-4 space-x-1">
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color="#94A3B8"
            />
            <Text className="text-xs text-[#94A3B8] uppercase tracking-widest">
              We protect your health information.
            </Text>
          </View>

          {/* Terms */}
          <Text className="text-center text-xs text-[#94A3B8]">
            By signing up, you agree to our{" "}
            <Text className="text-[#6B8F71] underline">Terms of Service</Text>{" "}
            and <Text className="text-[#6B8F71] underline">Privacy Policy</Text>
            .
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
