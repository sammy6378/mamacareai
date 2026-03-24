import Input from "@/components/ui/Input";
import { authService } from "@/services/authService";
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
    if (!validate()) return;

    setLoading(true);
    try {
      const { error } = await authService.signUp({
        full_name: fullName,
        email: emailOrPhone,
        password,
      });

      if (error) {
        Alert.alert("Signup Failed", error || "Failed to create account.");
        return;
      }

      router.replace("/auth/Signin");
    } catch (error: any) {
      Alert.alert(
        "Signup Failed",
        error.message || "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Scrollable form content */}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-14">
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

          {/* Sign In link */}
          <View className="flex-row justify-center items-center space-x-1">
            <Text className="text-[#475569] text-sm"> Not yet Registered? </Text>
            <TouchableOpacity onPress={() => router.push("/auth/Signin")}>
              <Text className="text-[#6B8F71] text-sm font-semibold">
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Terms — pinned to bottom, outside ScrollView */}
      <View className="px-6 pb-8 pt-3">
        <Text className="text-center text-xs text-[#94A3B8]">
          By signing up, you agree to our{" "}
          <Text className="text-[#6B8F71] underline">Terms of Service</Text> and{" "}
          <Text className="text-[#6B8F71] underline">Privacy Policy</Text>.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}
