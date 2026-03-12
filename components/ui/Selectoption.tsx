import { TouchableOpacity, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface OptionItem {
  label: string;
  value: string;
}

interface SelectOptionProps {
  label: string;
  options: OptionItem[];
  selected: string | string[] | null;
  onSelect: (value: string) => void;
  /** Allow multiple selections */
  multi?: boolean;
  error?: string;
}

export default function SelectOption({
  label,
  options,
  selected,
  onSelect,
  multi = false,
  error,
}: SelectOptionProps) {
  function isSelected(value: string) {
    if (!selected) return false;
    if (Array.isArray(selected)) return selected.includes(value);
    return selected === value;
  }

  return (
    <View className="mb-5">
      <Text className="text-sm font-medium text-[#0F172A] mb-2">{label}</Text>

      <View className="flex-row flex-wrap gap-2">
        {options.map((opt) => {
          const active = isSelected(opt.value);
          return (
            <TouchableOpacity
              key={opt.value}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.75}
              className={`flex-row items-center px-4 py-2 rounded-full border ${
                active
                  ? "bg-[#6B8F71] border-[#6B8F71]"
                  : "bg-[#F8F7F4] border-[#E2E0DA]"
              }`}
            >
              {active && multi && (
                <Ionicons
                  name="checkmark"
                  size={12}
                  color="#fff"
                  style={{ marginRight: 4 }}
                />
              )}
              <Text
                className={`text-sm font-medium ${
                  active ? "text-white" : "text-[#475569]"
                }`}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      ) : null}
    </View>
  );
}
