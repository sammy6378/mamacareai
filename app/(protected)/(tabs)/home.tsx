import { useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  StatusBar,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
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

interface DailyTip {
  emoji: string;
  category: string;
  title: string;
  body: string;
  readTime: string;
}

// ── Data ──────────────────────────────────────────────────────────────────────

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: "heart-outline",
    label: "Symptoms",
    sublabel: "Log how you feel",
    color: "#E05C7A",
    bg: "#FDF0F3",
    route: "/log",
  },
  {
    icon: "nutrition-outline",
    label: "Nutrition",
    sublabel: "Track meals",
    color: "#D4842A",
    bg: "#FEF6EC",
    route: "/log",
  },
  {
    icon: "fitness-outline",
    label: "Movement",
    sublabel: "Activity log",
    color: "#6B8F71",
    bg: "#EDF4EE",
    route: "/log",
  },
  {
    icon: "moon-outline",
    label: "Sleep",
    sublabel: "Track rest",
    color: "#6B7FD4",
    bg: "#EEF0FB",
    route: "/log",
  },
  {
    icon: "water-outline",
    label: "Hydration",
    sublabel: "Water intake",
    color: "#2AACCC",
    bg: "#EAF7FB",
    route: "/log",
  },
  {
    icon: "scale-outline",
    label: "Weight",
    sublabel: "Weekly check-in",
    color: "#A06BD4",
    bg: "#F4EEFB",
    route: "/log",
  },
];

const DAILY_TIPS: DailyTip[] = [
  {
    emoji: "🥦",
    category: "Nutrition",
    title: "Folate in your second trimester",
    body: "Dark leafy greens like spinach and kale are packed with folate — essential for baby's neural development. Aim for 2 cups daily.",
    readTime: "2 min read",
  },
  {
    emoji: "💤",
    category: "Rest & Recovery",
    title: "The power of left-side sleeping",
    body: "Sleeping on your left side improves circulation to your baby and reduces pressure on your liver. A full body pillow can help.",
    readTime: "3 min read",
  },
  {
    emoji: "🧘‍♀️",
    category: "Mindfulness",
    title: "Breathwork for pregnancy anxiety",
    body: "The 4-7-8 technique — inhale 4 counts, hold 7, exhale 8 — activates your parasympathetic nervous system and calms the body.",
    readTime: "2 min read",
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
      {/* Emoji block */}
      <View className="w-12 h-12 rounded-xl bg-[#F3F1EC] items-center justify-center mr-4">
        <Text style={{ fontSize: 24 }}>{tip.emoji}</Text>
      </View>

      {/* Text */}
      <View className="flex-1">
        <View className="flex-row items-center space-x-2 mb-1">
          <View className="px-2 py-0.5 rounded-full bg-[#E8EFE9]">
            <Text className="text-[10px] font-semibold text-[#6B8F71] uppercase tracking-wide">
              {tip.category}
            </Text>
          </View>
          <Text className="text-[10px] text-[#94A3B8]">{tip.readTime}</Text>
        </View>

        <Text className="text-sm font-semibold text-[#0F172A] leading-5 mb-1">
          {tip.title}
        </Text>
        <Text className="text-xs text-[#64748B] leading-4" numberOfLines={2}>
          {tip.body}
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
              Quick Log
            </Text>
            <TouchableOpacity onPress={() => router.push("/log" as any)}>
              <Text className="text-sm text-[#6B8F71] font-medium">
                See all →
              </Text>
            </TouchableOpacity>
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
            <TouchableOpacity>
              <Text className="text-sm text-[#6B8F71] font-medium">More →</Text>
            </TouchableOpacity>
          </View>

          {DAILY_TIPS.map((tip, i) => (
            <TipCard key={i} tip={tip} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
