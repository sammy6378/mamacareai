import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from "react-native";

export default function TagInput({
  label,
  hint,
  tags,
  suggestions,
  onAdd,
  onRemove,
  placeholder,
}: {
  label: string;
  hint?: string;
  tags: string[];
  suggestions: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState("");

  function addTag(value: string) {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) onAdd(trimmed);
    setInput("");
  }

  return (
    <View className="mb-5">
      <Text className="text-sm font-medium text-[#0F172A] mb-0.5">{label}</Text>
      {hint && <Text className="text-xs text-[#94A3B8] mb-2">{hint}</Text>}

      {/* Suggestion chips */}
      <View className="flex-row flex-wrap gap-2 mb-3">
        {suggestions
          .filter((s) => !tags.includes(s))
          .map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => onAdd(s)}
              className="px-3 py-1.5 rounded-full bg-[#F8F7F4] border border-[#E2E0DA]"
            >
              <Text className="text-xs text-[#475569]">+ {s}</Text>
            </TouchableOpacity>
          ))}
      </View>

      {/* Selected tags */}
      {tags.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mb-3">
          {tags.map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => onRemove(t)}
              className="flex-row items-center px-3 py-1.5 rounded-full bg-[#6B8F71] space-x-1"
            >
              <Text className="text-xs text-white font-medium">{t}</Text>
              <Ionicons name="close" size={11} color="#fff" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Custom input */}
      <View className="flex-row items-center bg-[#F8F7F4] border border-[#E2E0DA] rounded-xl px-4 h-12">
        <TextInput
          className="flex-1 text-sm text-[#0F172A]"
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => addTag(input)}
          returnKeyType="done"
        />
        <TouchableOpacity onPress={() => addTag(input)}>
          <Ionicons name="add-circle" size={22} color="#6B8F71" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
