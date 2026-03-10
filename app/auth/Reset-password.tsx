import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Input from "@/components/ui/Input";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [done, setDone] = useState(false);

  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});

  function validate() {
    const newErrors: typeof errors = {};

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

  function handleReset() {
    if (validate()) {
      // TODO: call your reset password service here
      setDone(true);
    }
  }

  // ── Success state ──────────────────────────────────────────────────────────
  if (done) {
    return (
      <View className="flex-1 bg-background px-6 pt-14">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-10">
          <View style={{ width: 24 }} />
          <Text className="text-lg font-semibold text-[#0F172A]">
            MamaCare AI
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <View className="flex-1 items-center justify-center pb-20">
          {/* Checkmark badge */}
          <View className="w-24 h-24 rounded-full bg-[#E8EFE9] items-center justify-center mb-8">
            <Ionicons
              name="checkmark-circle-outline"
              size={48}
              color="#6B8F71"
            />
          </View>

          <Text className="text-3xl font-bold text-[#0F172A] text-center mb-3">
            Password Reset!
          </Text>
          <Text className="text-[#475569] text-center text-base leading-6 mb-10">
            Your password has been updated{"\n"}successfully. You can now log in
            {"\n"}with your new password.
          </Text>

          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center w-full"
            activeOpacity={0.85}
            onPress={() => router.replace("/auth/Signin")}
          >
            <Text className="text-white text-lg font-semibold">
              Back to Log In
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Form state ─────────────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F3F1EC]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-14">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-10">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-[#0F172A]">
              MamaCare AI
            </Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Icon badge */}
          <View className="items-center mb-8">
            <View className="w-20 h-20 rounded-full bg-[#E8EFE9] items-center justify-center">
              <Ionicons
                name="shield-checkmark-outline"
                size={36}
                color="#6B8F71"
              />
            </View>
          </View>

          {/* Title & subtitle */}
          <Text className="text-3xl font-bold text-[#0F172A] text-center mb-2">
            Reset Password
          </Text>
          <Text className="text-[#475569] text-center text-base leading-6 mb-10">
            Create a strong new password for{"\n"}your MamaCare AI account.
          </Text>

          {/* Password strength hint */}
          <View className="flex-row items-start bg-[#E8EFE9] rounded-xl px-4 py-3 mb-6 space-x-2">
            <Ionicons
              name="information-circle-outline"
              size={18}
              color="#6B8F71"
              style={{ marginTop: 1 }}
            />
            <Text className="text-sm text-[#475569] flex-1 leading-5">
              Use at least 8 characters with a mix of letters, numbers, and
              symbols.
            </Text>
          </View>

          {/* New password */}
          <Input
            label="New Password"
            placeholder="Create a new password"
            isPassword
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          {/* Confirm password */}
          <Input
            label="Confirm New Password"
            placeholder="Repeat new password"
            isPassword
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
          />

          {/* Reset button */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-4"
            activeOpacity={0.85}
            onPress={handleReset}
          >
            <Text className="text-white text-lg font-semibold">
              Reset Password
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
