import { DailyTip } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";
import { useAuth } from "@/context/authContext";
import { getDailyTips } from "@/services/dailyTipsService";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import type { ViewStyle } from "react-native";
import {
  Animated,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View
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

type Profile = {
  full_name: string;
  current_week_of_pregnancy: number | null;
  pregnancy_stage: string | null;
  trimester: string | null;
  due_date: string | null;
};

// ── Constants ─────────────────────────────────────────────────────────────────

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: "bar-chart-outline",
    label: "Analytics",
    sublabel: "View progress",
    color: "#6B7FD4",
    bg: "#EEF0FB",
    route: "/Analytics",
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
    route: "/Mealplans",
  },
];

const TRIMESTER_LABEL: Record<string, string> = {
  first: "First Trimester",
  second: "Second Trimester",
  third: "Third Trimester",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function toDateStr(d: Date) {
  return d.toISOString().split("T")[0];
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function getDaysUntilDue(dueDateStr: string | null): number | null {
  if (!dueDateStr) return null;
  const diff = new Date(dueDateStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

function getCalendarWeek() {
  const today = new Date();
  const days = [];
  for (let i = -3; i <= 3; i++) {
    const d = new Date(today.getTime() + i * 86400000);
    days.push({
      dateStr: toDateStr(d),
      weekday: d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2),
      num: d.getDate(),
      isToday: i === 0,
    });
  }
  return days;
}

// ── Skeleton placeholder ──────────────────────────────────────────────────────

function SkeletonBox({ w, h, radius = 8 }: { w: ViewStyle["width"]; h: number; radius?: number }) {
  const anim = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        backgroundColor: "#E2E8F0",
        opacity: anim,
      }}
    />
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function CalendarStrip() {
  const [selected, setSelected] = useState(toDateStr(new Date()));
  const days = getCalendarWeek();

  return (
    <View className="px-4 mb-4">
      <View className="flex-row justify-between">
        {days.map(({ dateStr, weekday, num, isToday }) => {
          const isSelected = dateStr === selected;
          return (
            <TouchableOpacity
              key={dateStr}
              onPress={() => setSelected(dateStr)}
              className="flex-1 items-center mx-0.5 py-2.5 rounded-2xl"
              style={{
                backgroundColor: isSelected
                  ? "#6B8F71"
                  : isToday
                  ? "#EDF4EE"
                  : "transparent",
              }}
            >
              <Text
                className="text-[10px] font-semibold uppercase mb-1"
                style={{
                  color: isSelected ? "#FFFFFF" : "#94A3B8",
                }}
              >
                {weekday}
              </Text>
              <Text
                className="text-sm font-bold"
                style={{
                  color: isSelected ? "#FFFFFF" : isToday ? "#6B8F71" : "#0F172A",
                }}
              >
                {num}
              </Text>
              {isToday && !isSelected && (
                <View className="w-1 h-1 rounded-full bg-[#6B8F71] mt-1" />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function PregnancyWeekCard({ profile }: { profile: Profile }) {
  const week = profile.current_week_of_pregnancy || 0;
  const pct = Math.round((week / 40) * 100);
  const daysLeft = getDaysUntilDue(profile.due_date);
  const trimesterLabel =
    TRIMESTER_LABEL[profile.trimester || ""] || "Pregnancy";

  return (
    <View
      className="mx-4 mb-4 rounded-3xl p-5 overflow-hidden"
      style={{ backgroundColor: "#2D4A35" }}
    >
      {/* Top row */}
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase tracking-widest text-white/60 mb-1">
            {trimesterLabel}
          </Text>
          <View className="flex-row items-end">
            <Text className="text-6xl font-bold text-white leading-none">{week}</Text>
            <Text className="text-xl text-white/50 mb-1.5 ml-1">/ 40</Text>
          </View>
          <Text className="text-sm text-white/70 mt-1">weeks pregnant</Text>
        </View>

        {/* Circle ring */}
        <View
          className="items-center justify-center"
          style={{ width: 72, height: 72 }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              borderWidth: 5,
              borderColor: "rgba(255,255,255,0.12)",
              position: "absolute",
            }}
          />
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              borderWidth: 5,
              borderColor: "transparent",
              borderTopColor: "rgba(255,255,255,0.85)",
              borderRightColor: pct > 25 ? "rgba(255,255,255,0.85)" : "transparent",
              position: "absolute",
              transform: [{ rotate: `${(week / 40) * 360 - 90}deg` }],
            }}
          />
          <Text className="text-xs font-bold text-white">{pct}%</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View className="h-1.5 rounded-full overflow-hidden mb-3" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
        <View
          className="h-1.5 rounded-full"
          style={{ width: `${pct}%`, backgroundColor: "#A8D5B0" }}
        />
      </View>

      {/* Bottom pills */}
      <View className="flex-row gap-3">
        {daysLeft !== null && (
          <View className="flex-row items-center bg-white/10 rounded-full px-3 py-1.5">
            <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.7)" />
            <Text className="text-xs text-white/80 ml-1.5 font-medium">
              {daysLeft} days to due
            </Text>
          </View>
        )}
        {week > 0 && (
          <View className="flex-row items-center bg-white/10 rounded-full px-3 py-1.5">
            <Ionicons name="heart-outline" size={12} color="rgba(255,255,255,0.7)" />
            <Text className="text-xs text-white/80 ml-1.5 font-medium">
              {40 - week} weeks left
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

function PregnancyWeekSkeleton() {
  return (
    <View
      className="mx-4 mb-4 rounded-3xl p-5"
      style={{ backgroundColor: "#2D4A35" }}
    >
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1 gap-2">
          <SkeletonBox w={80} h={10} />
          <SkeletonBox w={120} h={52} radius={12} />
          <SkeletonBox w={100} h={10} />
        </View>
        <View
          style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 5, borderColor: "rgba(255,255,255,0.12)" }}
        />
      </View>
      <SkeletonBox w="100%" h={6} radius={4} />
      <View className="flex-row gap-3 mt-3">
        <SkeletonBox w={120} h={28} radius={14} />
        <SkeletonBox w={100} h={28} radius={14} />
      </View>
    </View>
  );
}

function NoProfileBanner() {
  return (
    <View
      className="mx-4 mb-4 rounded-3xl p-5 items-center"
      style={{ backgroundColor: "#F3F1EC" }}
    >
      <View className="w-14 h-14 rounded-full bg-white items-center justify-center mb-3">
        <Ionicons name="person-outline" size={26} color="#CBD5E1" />
      </View>
      <Text className="text-base font-bold text-[#0F172A] mb-1">Profile not set up</Text>
      <Text className="text-xs text-[#94A3B8] text-center mb-4 leading-5">
        Complete your profile to see your pregnancy progress and personalised care.
      </Text>
      <TouchableOpacity
        className="bg-[#6B8F71] px-6 py-2.5 rounded-xl"
        onPress={() => router.push("/(protected)/profile/Profiledata" as any)}
      >
        <Text className="text-white text-sm font-semibold">Complete Setup →</Text>
      </TouchableOpacity>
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

function QuickActionsSkeleton() {
  return (
    <View className="flex-row justify-between px-4 mb-4">
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          className="rounded-2xl p-3 items-center"
          style={{ width: "30%", backgroundColor: "#F3F1EC" }}
        >
          <SkeletonBox w={40} h={40} radius={20} />
          <View className="mt-2">
            <SkeletonBox w={50} h={10} />
          </View>
          <View className="mt-1">
            <SkeletonBox w={40} h={8} />
          </View>
        </View>
      ))}
    </View>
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
      <View className="w-12 h-12 rounded-xl bg-[#F3F1EC] items-center justify-center mr-4">
        <Text style={{ fontSize: 20 }}>💡</Text>
      </View>
      <View className="flex-1">
        {tip.category && (
          <View className="self-start px-2 py-0.5 rounded-full bg-[#E8EFE9] mb-1">
            <Text className="text-[10px] font-semibold text-[#6B8F71] uppercase">
              {tip.category}
            </Text>
          </View>
        )}
        <Text className="text-sm font-semibold text-[#0F172A] mb-1">{tip.title}</Text>
        <Text className="text-xs text-[#64748B]" numberOfLines={2}>{tip.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color="#CBD5E1" style={{ alignSelf: "center", marginLeft: 8 }} />
    </TouchableOpacity>
  );
}

function TipsSkeleton() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          className="bg-white rounded-2xl p-4 mb-3 flex-row"
          style={{ shadowColor: "#0F172A", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 }}
        >
          <SkeletonBox w={48} h={48} radius={12} />
          <View className="flex-1 ml-4 gap-2 justify-center">
            <SkeletonBox w={60} h={10} />
            <SkeletonBox w="80%" h={12} />
            <SkeletonBox w="60%" h={10} />
          </View>
        </View>
      ))}
    </>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [tips, setTips] = useState<DailyTip[]>([]);
  const [tipsLoading, setTipsLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchTips();
  }, []);

  async function fetchProfile() {
    if (!user?.id) { setProfileLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, current_week_of_pregnancy, pregnancy_stage, trimester, due_date")
        .eq("id", user.id)
        .single();
      if (error) throw error;
      setProfile(data as Profile);
    } catch (err: any) {
      console.error("Failed to load profile:", err.message);
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }

  async function fetchTips() {
    try {
      const data = await getDailyTips(3);
      setTips(data);
    } catch (err) {
      console.error(err);
    } finally {
      setTipsLoading(false);
    }
  }

  const firstName = profile?.full_name?.split(" ")[0] || (user?.email?.split("@")[0] ?? "there");

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View className="flex-row items-center justify-between px-4 mb-5">
          <View>
            {profileLoading ? (
              <View className="gap-1.5">
                <SkeletonBox w={90} h={10} />
                <SkeletonBox w={130} h={22} radius={6} />
              </View>
            ) : (
              <>
                <Text className="text-sm text-[#94A3B8] font-medium">
                  {getGreeting()} 👋
                </Text>
                <Text className="text-2xl font-bold text-[#0F172A]">
                  {firstName}
                </Text>
              </>
            )}
          </View>

          {/* Notification bell */}
          <TouchableOpacity
            onPress={() => router.push("/(protected)/Notifications" as any)}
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
          </TouchableOpacity>
        </View>

        {/* ── Calendar strip ── */}
        <CalendarStrip />

        {/* ── Pregnancy week card ── */}
        {profileLoading ? (
          <PregnancyWeekSkeleton />
        ) : profile?.current_week_of_pregnancy ? (
          <PregnancyWeekCard profile={profile} />
        ) : (
          <NoProfileBanner />
        )}

        {/* ── Quick Actions ── */}
        <View className="px-4 mb-4">
          <Text className="text-base font-bold text-[#0F172A] mb-3">Quick Access</Text>
          {profileLoading ? (
            <QuickActionsSkeleton />
          ) : (
            <View className="flex-row flex-wrap justify-between">
              {QUICK_ACTIONS.map((action) => (
                <QuickActionCard key={action.label} action={action} />
              ))}
            </View>
          )}
        </View>

        {/* ── Daily Tips ── */}
        <View className="px-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-[#0F172A]">Daily Tips</Text>
            <TouchableOpacity onPress={() => router.push("/(protected)/Dailytips" as any)}>
              <Text className="text-sm text-[#6B8F71] font-medium">More →</Text>
            </TouchableOpacity>
          </View>

          {tipsLoading ? (
            <TipsSkeleton />
          ) : tips.length === 0 ? (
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
            tips.map((tip, i) => <TipCard key={i} tip={tip} />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}