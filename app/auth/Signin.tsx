import Input from "@/components/ui/Input";
import { authService } from "@/services/authService";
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

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  function validate() {
    const newErrors: typeof errors = {};

    if (!email.trim()) {
      newErrors.email = "Email is required.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await authService.signIn({
        email,
        password,
      });

      if (result.error) {
        setErrors({
          email: "Invalid email or password",
        });
        return;
      }
      router.replace("/(protected)/(tabs)/home");
    } catch (error: any) {
      Alert.alert(
        "Signin Failed",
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
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-14">
          {/* Header */}
          <View className="flex-row items-center justify-center mb-10">
            <Text className="text-lg font-semibold text-[#0F172A]">
              MamaCare AI
            </Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Icon badge */}
          <View className="items-center mb-6">
            <View className="w-20 h-20 rounded-full bg-[#E8EFE9] items-center justify-center">
              <Ionicons name="happy-outline" size={36} color="#6B8F71" />
            </View>
          </View>

          {/* Title & subtitle */}
          <Text className="text-3xl font-bold text-[#0F172A] text-center mb-2">
            Welcome Back
          </Text>
          <Text className="text-[#475569] text-center text-base leading-6 mb-10">
            We&apos;re here to support you and your little{"\n"}one&apos;s
            journey.
          </Text>

          {/* Form fields */}
          <Input
            label="Email"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            isPassword
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          {/* Forgot password */}
          <TouchableOpacity
            className="items-end mb-6"
            onPress={() => router.push("/auth/Forgot-password")}
          >
            <Text className="text-[#6B8F71] text-sm font-medium">
              Forgot Password?
            </Text>
          </TouchableOpacity>

          {/* Log In CTA */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mb-8"
            activeOpacity={0.85}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-semibold">Log In</Text>
            )}
          </TouchableOpacity>

          {/* Create account link */}
          <View className="flex-row justify-center items-center space-x-1">
            <Text className="text-[#475569] text-sm">New to MamaCare AI? </Text>
            <TouchableOpacity onPress={() => router.push("/auth/Signup")}>
              <Text className="text-[#6B8F71] text-sm font-semibold">
                Create Account
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
