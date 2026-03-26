import type { DailyTip, DailyTipCategory } from "@/components/types/all_types";
import { getDailyTips } from "@/services/dailyTipsService";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const CATEGORY_LABELS: Record<Exclude<DailyTipCategory, null>, string> = {
  nutrition: "Nutrition",
  exercise: "Exercise",
  mental_health: "Mental Health",
  general: "General",
};

const CATEGORY_COLORS: Record<Exclude<DailyTipCategory, null>, string> = {
  nutrition: "#3F8C52",
  exercise: "#2A8BA8",
  mental_health: "#B26A3A",
  general: "#64748B",
};

const CATEGORY_BG: Record<Exclude<DailyTipCategory, null>, string> = {
  nutrition: "#E9F5ED",
  exercise: "#EAF6FA",
  mental_health: "#FBF1EA",
  general: "#F1F5F9",
};

function CategoryBadge({ category }: { category: DailyTipCategory }) {
  if (!category) {
    return (
      <View className="px-3 py-1 rounded-full bg-[#F1F5F9]">
        <Text className="text-xs font-semibold text-[#64748B]">General</Text>
      </View>
    );
  }

  return (
    <View
      className="px-3 py-1 rounded-full"
      style={{ backgroundColor: CATEGORY_BG[category] }}
    >
      <Text
        className="text-xs font-semibold"
        style={{ color: CATEGORY_COLORS[category] }}
      >
        {CATEGORY_LABELS[category]}
      </Text>
    </View>
  );
}

function TipCard({ tip }: { tip: DailyTip }) {
  const formattedDate = new Date(tip.updated_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

  return (
    <View
      className="bg-white rounded-2xl p-4 mb-3"
      style={{
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 5,
        elevation: 2,
      }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <CategoryBadge category={tip.category} />
        <Text className="text-xs text-[#94A3B8]">Updated {formattedDate}</Text>
      </View>

      <Text className="text-base font-bold text-[#0F172A] mb-2">
        {tip.title}
      </Text>
      <Text className="text-sm leading-6 text-[#475569]">
        {tip.description}
      </Text>
    </View>
  );
}

export default function Dailytips() {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] =
    useState<DailyTipCategory>(null);

  const {
    data: tips = [],
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["daily-tips"],
    queryFn: () => getDailyTips(),
    staleTime: 1000 * 60 * 10,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const filteredTips = useMemo(() => {
    if (!selectedCategory) return tips;
    return tips.filter((tip: DailyTip) => tip.category === selectedCategory);
  }, [tips, selectedCategory]);

  const categories: DailyTipCategory[] = [
    null,
    "nutrition",
    "exercise",
    "mental_health",
    "general",
  ];

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <View className="flex-1 bg-background">
      <View
        className="px-4 pb-4 border-b border-[#ECEBE7]"
        style={{ paddingTop: insets.top + 12 }}
      >
        {/* back */}
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-[28px] font-bold text-[#0F172A]">Daily Tips</Text>
        <Text className="text-sm text-[#64748B] mt-1">
          Evidence-based suggestions for your pregnancy journey.
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 14,
          paddingBottom: 32,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={onRefresh}
            tintColor="#6B8F71"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 10 }}
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            const label = category ? CATEGORY_LABELS[category] : "All";

            return (
              <TouchableOpacity
                key={category ?? "all"}
                onPress={() => setSelectedCategory(category)}
                className="mr-2 px-4 py-2 rounded-full border"
                style={{
                  backgroundColor: isSelected ? "#6B8F71" : "#FFFFFF",
                  borderColor: isSelected ? "#6B8F71" : "#E2E8F0",
                }}
              >
                <Text
                  className="text-xs font-semibold"
                  style={{ color: isSelected ? "#FFFFFF" : "#475569" }}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Loading */}
        {isLoading ? (
          <View className="items-center justify-center py-20">
            <ActivityIndicator size="large" color="#6B8F71" />
            <Text className="text-sm text-[#64748B] mt-3">
              Loading daily tips...
            </Text>
          </View>
        ) : error ? (
          <View className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-4 mt-3">
            <View className="flex-row items-center mb-2">
              <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
              <Text className="text-sm font-semibold text-[#B91C1C] ml-2">
                Could not load tips
              </Text>
            </View>

            <Text className="text-sm text-[#7F1D1D] mb-3">
              {error instanceof Error ? error.message : "Something went wrong"}
            </Text>

            <TouchableOpacity
              onPress={() => refetch()}
              className="self-start px-4 py-2 rounded-lg bg-[#B91C1C]"
            >
              <Text className="text-white text-xs font-semibold">
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        ) : filteredTips.length === 0 ? (
          <View className="items-center justify-center py-20 px-6">
            <Ionicons name="leaf-outline" size={28} color="#94A3B8" />
            <Text className="text-base font-semibold text-[#0F172A] mt-3 mb-1">
              No tips yet
            </Text>
            <Text className="text-sm text-[#64748B] text-center">
              No tips match this category right now. Pull down to refresh.
            </Text>
          </View>
        ) : (
          filteredTips.map((tip: DailyTip) => (
            <TipCard key={tip.id} tip={tip} />
          ))
        )}
      </ScrollView>
    </View>
  );
}
