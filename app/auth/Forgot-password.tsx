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

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function validate() {
    if (!email.trim()) {
      setError("Email or phone is required.");
      return false;
    }
    setError("");
    return true;
  }

  function handleSend() {
    if (validate()) {
      // TODO: call your password reset service here
      setSent(true);
    }
  }

  if (sent) {
    return (
      <View className="flex-1 bg-background px-6 pt-14">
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

        {/* Success state */}
        <View className="flex-1 items-center justify-center pb-20">
          <View className="w-24 h-24 rounded-full bg-[#E8EFE9] items-center justify-center mb-8">
            <Ionicons name="mail-outline" size={44} color="#6B8F71" />
          </View>

          <Text className="text-3xl font-bold text-[#0F172A] text-center mb-3">
            Check Your Inbox
          </Text>
          <Text className="text-[#475569] text-center text-base leading-6 mb-10">
            We&apos;ve sent a password reset link to{"\n"}
            <Text className="font-semibold text-[#0F172A]">{email}</Text>
            {"\n\n"}Check your email and follow the{"\n"}instructions to reset
            your password.
          </Text>

          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center w-full mb-4"
            activeOpacity={0.85}
            onPress={() => router.push("/auth/Signin")}
          >
            <Text className="text-white text-lg font-semibold">
              Back to Log In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSend}>
            <Text className="text-[#6B8F71] text-sm font-medium">
              Didn&apos;t receive it? Resend email
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
              <Ionicons name="lock-open-outline" size={36} color="#6B8F71" />
            </View>
          </View>

          {/* Title & subtitle */}
          <Text className="text-3xl font-bold text-[#0F172A] text-center mb-2">
            Forgot Password?
          </Text>
          <Text className="text-[#475569] text-center text-base leading-6 mb-10">
            No worries! Enter your email or phone and{"\n"}we&apos;ll send you a
            reset link.
          </Text>

          {/* Email field */}
          <Input
            label="Email or Phone"
            placeholder="Enter your email or phone"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            error={error}
          />

          {/* Send reset link */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-4 mb-6"
            activeOpacity={0.85}
            onPress={handleSend}
          >
            <Text className="text-white text-lg font-semibold">
              Send Reset Link
            </Text>
          </TouchableOpacity>

          {/* Back to login */}
          <View className="flex-row justify-center items-center">
            <TouchableOpacity
              className="flex-row items-center space-x-1"
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={14} color="#6B8F71" />
              <Text className="text-[#6B8F71] text-sm font-medium">
                Back to Log In
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
