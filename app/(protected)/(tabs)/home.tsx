import { DailyTip } from "@/components/types/all_types";
import { getDailyTips } from "@/services/dailyTipsService";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Types ─────────────────────────────────────────────────────────────────────

interface QuickAction {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  sublabel: string;
  color: string;
  bg: string;
  route: string;
}

// ── Data ──────────────────────────────────────────────────────────────────────

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: "bar-chart-outline",
    label: "Analytics",
    sublabel: "View progress",
    color: "#6B7FD4",
    bg: "#EEF0FB",
    route: "/log",
  },
  {
    icon: "clipboard-outline",
    label: "Daily Tips",
    sublabel: "Health advice",
    color: "#6B8F71",
    bg: "#EDF4EE",
    route: "/(protected)/Dailytips",
  },
  {
    icon: "restaurant-outline",
    label: "Meal Plans",
    sublabel: "Nutrition guide",
    color: "#D4842A",
    bg: "#FEF6EC",
    route: "/log",
  },
];

// ── Subcomponents ─────────────────────────────────────────────────────────────

function WeekBadge({ week }: { week: number }) {
  return (
    <View className="flex-row items-center justify-between">
      {/* Left */}
      <View className="flex-1">
        <Text className="text-xs font-medium uppercase tracking-widest mb-1">
          Current Week
        </Text>
        <View className="flex-row items-end space-x-1">
          <Text className="text-5xl font-bold leading-none">{week}</Text>
          <Text className="text-base mb-1">/ 40</Text>
        </View>
        <Text className="text-sm mt-1">Second Trimester · Week {week}</Text>
      </View>

      {/* Right — circular progress ring (decorative) */}
      <View
        className="items-center justify-center"
        style={{ width: 72, height: 72 }}
      >
        {/* Outer ring */}
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            borderWidth: 5,
            borderColor: "rgba(255,255,255,0.15)",
            position: "absolute",
          }}
        />
        {/* Filled arc approximation using a rotated view */}
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            borderWidth: 5,
            borderColor: "transparent",
            borderTopColor: "rgba(255,255,255,0.9)",
            borderRightColor: "rgba(255,255,255,0.9)",
            position: "absolute",
            transform: [{ rotate: `${(week / 40) * 360 - 90}deg` }],
          }}
        />
        <Text className=" text-xs font-semibold">
          {Math.round((week / 40) * 100)}%
        </Text>
      </View>
      {/* Progress bar */}
      <View className="mt-4 bg-white/20 rounded-full h-1.5 overflow-hidden">
        <View
          className="bg-[#6B8F71] rounded-full h-1.5"
          style={{ width: `${(week / 40) * 100}%` }}
        />
      </View>
    </View>
  );
}

function QuickActionCard({ action }: { action: QuickAction }) {
  const scale = useRef(new Animated.Value(1)).current;

  function onPressIn() {
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start();
  }
  function onPressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  }

  return (
    <Animated.View style={{ transform: [{ scale }], width: "30%" }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={() => router.push(action.route as any)}
        className="rounded-2xl p-3 items-center mb-3"
        style={{ backgroundColor: action.bg }}
      >
        <View
          className="w-10 h-10 rounded-full items-center justify-center mb-2"
          style={{ backgroundColor: `${action.color}22` }}
        >
          <Ionicons name={action.icon} size={20} color={action.color} />
        </View>
        <Text className="text-xs font-semibold text-[#0F172A] text-center">
          {action.label}
        </Text>
        <Text className="text-[10px] text-[#94A3B8] text-center mt-0.5">
          {action.sublabel}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function TipCard({ tip }: { tip: DailyTip }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      className="bg-white rounded-2xl p-4 mb-3 flex-row"
      style={{
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      {/* Placeholder icon */}
      <View className="w-12 h-12 rounded-xl bg-[#F3F1EC] items-center justify-center mr-4">
        <Text style={{ fontSize: 20 }}>💡</Text>
      </View>

      {/* Text */}
      <View className="flex-1">
        <View className="flex-row items-center space-x-2 mb-1">
          {tip.category && (
            <View className="px-2 py-0.5 rounded-full bg-[#E8EFE9]">
              <Text className="text-[10px] font-semibold text-[#6B8F71] uppercase">
                {tip.category}
              </Text>
            </View>
          )}
        </View>

        <Text className="text-sm font-semibold text-[#0F172A] mb-1">
          {tip.title}
        </Text>

        <Text className="text-xs text-[#64748B]" numberOfLines={2}>
          {tip.description}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={16}
        color="#CBD5E1"
        style={{ alignSelf: "center", marginLeft: 8 }}
      />
    </TouchableOpacity>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [tips, setTips] = useState<DailyTip[]>([]);

  useEffect(() => {
    const fetchTips = async () => {
      try {
        const data = await getDailyTips(3);
        setTips(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchTips();
  }, []);

  // Replace with useAuth() / context
  const user = {
    full_name: "Jane Doe",
    current_week: 22,
    pregnancy_stage: "pregnant" as const,
    unread_notifications: 3,
  };

  const firstName = user.full_name.split(" ")[0];

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View className="flex-row items-center justify-between px-4 mb-6">
          <View>
            <Text className="text-sm text-[#94A3B8] font-medium">
              {getGreeting()} 👋
            </Text>
            <Text className="text-2xl font-bold text-[#0F172A]">
              {firstName}
            </Text>
          </View>

          {/* Notification bell */}
          <TouchableOpacity
            onPress={() => router.push("/notifications" as any)}
            activeOpacity={0.75}
            className="w-11 h-11 rounded-full bg-white items-center justify-center"
            style={{
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 6,
              elevation: 4,
            }}
          >
            <Ionicons name="notifications-outline" size={22} color="#0F172A" />
            {user.unread_notifications > 0 && (
              <View
                className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#E05C7A] items-center justify-center"
                style={{ zIndex: 1 }}
              >
                <Text className="text-white text-[9px] font-bold">
                  {user.unread_notifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Pregnancy week card ── */}
        <View className="px-6 my-4">
          <WeekBadge week={user.current_week} />
        </View>

        {/* ── Quick Actions ── */}
        <View className="px-4 my-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-[#0F172A]">
              Quick Access
            </Text>
          </View>

          {/* 3-column grid */}
          <View className="flex-row flex-wrap justify-between">
            {QUICK_ACTIONS.map((action) => (
              <QuickActionCard key={action.label} action={action} />
            ))}
          </View>
        </View>

        {/* ── Daily Tips ── */}
        <View className="px-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-[#0F172A]">
              Daily Tips
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(protected)/Dailytips")}>
              <Text className="text-sm text-[#6B8F71] font-medium">More →</Text>
            </TouchableOpacity>
          </View>

          {tips.length === 0 ? (
            <View className="items-center justify-center py-10 px-6">
              <Ionicons name="leaf-outline" size={28} color="#94A3B8" />
              <Text className="text-base font-semibold text-[#0F172A] mt-3 mb-1">
                No tips yet
              </Text>
              <Text className="text-sm text-[#64748B] text-center">
                No tips available right now. Pull down to refresh.
              </Text>
            </View>
          ) : (
            tips.map((tip, i) => (
              <TipCard key={i} tip={tip} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
