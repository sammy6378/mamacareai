import { useAuth } from "@/context/authContext";
import { getProfile } from "@/services/profileService";
import { getUserLogs } from "@/services/symptomLogService";
import { generateInsights, type Insight } from "@/services/predictionService";
import { useQuery } from "@tanstack/react-query";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

// ── Insight card colors by type ───────────────────────────────────────────────

const TYPE_STYLES: Record<
  Insight["type"],
  { bg: string; border: string; badge: string; badgeText: string; icon: string }
> = {
  risk: {
    bg: "#FFF4F4",
    border: "#F1D2D2",
    badge: "#FEE2E2",
    badgeText: "#9F1239",
    icon: "⚠️",
  },
  tip: {
    bg: "#F0FDF4",
    border: "#BBF7D0",
    badge: "#DCFCE7",
    badgeText: "#166534",
    icon: "💡",
  },
  info: {
    bg: "#F8FAFF",
    border: "#BFDBFE",
    badge: "#DBEAFE",
    badgeText: "#1E40AF",
    icon: "ℹ️",
  },
};

function InsightCard({ insight }: { insight: Insight }) {
  const s = TYPE_STYLES[insight.type];
  return (
    <View
      className="mb-4 p-4 rounded-2xl"
      style={{ backgroundColor: s.bg, borderWidth: 1, borderColor: s.border }}
    >
      <View className="flex-row items-center mb-2 gap-2">
        <Text className="text-base">{s.icon}</Text>
        <View
          className="px-2 py-0.5 rounded-full"
          style={{ backgroundColor: s.badge }}
        >
          <Text
            className="text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: s.badgeText }}
          >
            {insight.type}
          </Text>
        </View>
      </View>
      <Text className="font-semibold text-base text-[#0F172A] mb-1">
        {insight.title}
      </Text>
      <Text className="text-sm text-[#475569] leading-5">
        {insight.description}
      </Text>
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function InsightsScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await getProfile(user!.id);
      if (error) throw new Error(error);
      if (!data) throw new Error("Profile not found");
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: logs = [] } = useQuery({
    queryKey: ["symptom-logs", user?.id],
    queryFn: async () => {
      const { data, error } = await getUserLogs(user!.id);
      if (error) throw new Error(error);
      return data ?? []; 
    },
    enabled: !!user?.id,
  });

  const {
    data: insights = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["insights", user?.id, logs.length],
    queryFn: () => generateInsights(profile!, logs),
    enabled: !!profile,
    staleTime: 1000 * 60 * 10,
  });

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 32,
        paddingHorizontal: 16,
      }}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between mb-1">
        {/* arrow back */}
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#6B8F71" />
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-[#0F172A]">Your Insights</Text>
        {!isLoading && (
          <TouchableOpacity onPress={() => refetch()}>
            <Text className="text-sm font-medium text-[#6B8F71]">Refresh</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text className="text-sm text-[#64748B] mb-6">
        AI-personalized suggestions based on your health data
      </Text>

      {/* Loading */}
      {isLoading && (
        <View className="items-center py-16 gap-3">
          <ActivityIndicator size="large" color="#6B8F71" />
          <Text className="text-sm text-[#94A3B8]">
            Analyzing your health data…
          </Text>
        </View>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <View className="items-center py-16 gap-3">
          <Text className="text-base text-[#9F1239]">
            Could not load insights.
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="px-4 py-2 rounded-full"
            style={{ backgroundColor: "#6B8F71" }}
          >
            <Text className="text-white text-sm font-medium">Try again</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Insight cards */}
      {!isLoading &&
        !isError &&
        (insights.length === 0 ? (
          <Text className="text-[#94A3B8] text-sm text-center py-12">
            No insights available yet.
          </Text>
        ) : (
          insights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))
        ))}
    </ScrollView>
  );
}
