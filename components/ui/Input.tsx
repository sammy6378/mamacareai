import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface InputProps extends TextInputProps {
  label: string;
  icon?: IconName;
  /** Set to true to render a password toggle (eye icon) */
  isPassword?: boolean;
  error?: string;
}

export default function Input({
  label,
  icon,
  isPassword = false,
  error,
  ...props
}: InputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View className="mb-4">
      {/* Label */}
      <Text className="text-sm font-medium text-[#0F172A] mb-1">{label}</Text>

      {/* Input wrapper */}
      <View
        className={`flex-row items-center bg-background border rounded-lg px-4 h-14 ${
          error ? "border-red-400" : "border-[#E2E0DA]"
        }`}
      >
        <TextInput
          className="flex-1 text-[#0F172A] text-base"
          placeholderTextColor="#94A3B8"
          secureTextEntry={isPassword && !visible}
          {...props}
        />

        {/* Right icon — password toggle or static icon */}
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setVisible((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={visible ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#94A3B8"
            />
          </TouchableOpacity>
        ) : icon ? (
          <Ionicons name={icon} size={20} color="#94A3B8" />
        ) : null}
      </View>

      {/* Inline error */}
      {error ? (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      ) : null}
    </View>
  );
}
