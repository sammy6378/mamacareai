import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef } from "react";
import {
    Animated,
    Linking,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Constants ─────────────────────────────────────────────────────────────────

const APP_VERSION = "1.0.0";
const BUILD = "2026.03";

const FEATURES = [
  {
    icon: "🤰",
    title: "Pregnancy Tracking",
    desc: "Week-by-week progress, trimester milestones, and personalised insights tailored to your journey.",
    color: "#6B8F71",
    bg: "#EDF4EE",
  },
  {
    icon: "🍽️",
    title: "Nutrition & Meal Plans",
    desc: "AI-generated meal plans aligned with your dietary preferences, allergies, and nutritional needs.",
    color: "#D4842A",
    bg: "#FEF6EC",
  },
  {
    icon: "📋",
    title: "Symptom Logging",
    desc: "Track daily symptoms, mood, sleep, and pain levels with rich analytics over time.",
    color: "#6B7FD4",
    bg: "#EEF0FB",
  },
  {
    icon: "💡",
    title: "Daily Health Tips",
    desc: "Evidence-based tips curated for your pregnancy week, trimester, and health background.",
    color: "#B05C6E",
    bg: "#F5E0E8",
  },
  {
    icon: "🔒",
    title: "Private & Secure",
    desc: "Your health data is encrypted and never shared with third parties. You own your data.",
    color: "#4E8FA8",
    bg: "#E0F0F5",
  },
];

const VALUES = [
  { icon: "heart-outline" as const, label: "Built with care", sub: "Every feature designed for mothers" },
  { icon: "shield-checkmark-outline" as const, label: "Privacy first", sub: "Your data stays yours" },
  { icon: "leaf-outline" as const, label: "Evidence-based", sub: "Grounded in medical research" },
  { icon: "people-outline" as const, label: "Inclusive", sub: "For every pregnancy journey" },
];

const LINKS = [
  { label: "Privacy Policy", icon: "document-text-outline" as const, url: "https://mamacare.ai/privacy" },
  { label: "Terms of Service", icon: "reader-outline" as const, url: "https://mamacare.ai/terms" },
  { label: "Contact Support", icon: "mail-outline" as const, url: "mailto:support@mamacare.ai" },
  { label: "Rate the App", icon: "star-outline" as const, url: "https://mamacare.ai/rate" },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function FeatureCard({ feature, index }: { feature: typeof FEATURES[number]; index: number }) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
        className="rounded-3xl p-4 mb-3"
        style={{
          backgroundColor: feature.bg,
          borderWidth: 1,
          borderColor: feature.color + "20",
        }}
      >
        <View className="flex-row items-start gap-3">
          <View
            className="w-11 h-11 rounded-2xl items-center justify-center"
            style={{ backgroundColor: feature.color + "18" }}
          >
            <Text style={{ fontSize: 22 }}>{feature.icon}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-sm font-bold mb-1" style={{ color: feature.color === "#6B8F71" ? "#2D4A35" : "#1E293B" }}>
              {feature.title}
            </Text>
            <Text className="text-xs leading-5 text-[#64748B]">{feature.desc}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ValueBadge({ item }: { item: typeof VALUES[number] }) {
  return (
    <View className="w-[48%] bg-white rounded-2xl p-3.5 mb-3 border border-[#F1F5F9]"
      style={{
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
      }}
    >
      <View className="w-8 h-8 rounded-xl bg-[#EDF4EE] items-center justify-center mb-2">
        <Ionicons name={item.icon} size={16} color="#6B8F71" />
      </View>
      <Text className="text-xs font-bold text-[#0F172A] mb-0.5">{item.label}</Text>
      <Text className="text-[11px] text-[#94A3B8] leading-4">{item.sub}</Text>
    </View>
  );
}

function LinkRow({ item }: { item: typeof LINKS[number] }) {
  return (
    <TouchableOpacity
      onPress={() => Linking.openURL(item.url)}
      activeOpacity={0.7}
      className="flex-row items-center px-4 py-3.5"
    >
      <View className="w-8 h-8 rounded-full bg-[#EDF4EE] items-center justify-center mr-3">
        <Ionicons name={item.icon} size={15} color="#6B8F71" />
      </View>
      <Text className="flex-1 text-sm font-medium text-[#1E293B]">{item.label}</Text>
      <Ionicons name="chevron-forward" size={15} color="#CBD5E1" />
    </TouchableOpacity>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function AboutScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View
        className="flex-row items-center justify-between px-4 bg-background border-b border-[#F1F5F9]"
        style={{ paddingTop: insets.top + 12, paddingBottom: 14 }}
      >
        <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-base font-bold text-[#0F172A]">About MamaCare AI</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View
          className="mx-4 mt-5 rounded-3xl overflow-hidden p-6"
          style={{ backgroundColor: "#2D4A35" }}
        >
          {/* Decorative circles */}
          <View
            style={{
              position: "absolute", top: -30, right: -30,
              width: 120, height: 120, borderRadius: 60,
              backgroundColor: "rgba(255,255,255,0.05)",
            }}
          />
          <View
            style={{
              position: "absolute", bottom: -20, left: 40,
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: "rgba(255,255,255,0.04)",
            }}
          />

          {/* Logo mark */}
          <View className="w-16 h-16 rounded-3xl items-center justify-center mb-4"
            style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          >
            <Text style={{ fontSize: 32 }}>🌿</Text>
          </View>

          <Text className="text-2xl font-bold text-white mb-1">MamaCare AI</Text>
          <Text className="text-sm text-white/60 mb-4">
            Your intelligent companion for every step of your pregnancy journey.
          </Text>

          {/* Version pills */}
          <View className="flex-row gap-2">
            <View className="px-3 py-1.5 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.12)" }}>
              <Text className="text-xs font-semibold text-white/80">v{APP_VERSION}</Text>
            </View>
            <View className="px-3 py-1.5 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
              <Text className="text-xs text-white/50">Build {BUILD}</Text>
            </View>
          </View>
        </View>

        {/* ── Mission ── */}
        <View className="px-5 mt-6 mb-2">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-3">
            Our Mission
          </Text>
          <View className="bg-white rounded-3xl p-5 border border-[#F1F5F9]"
            style={{
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Text className="text-sm text-[#334155] leading-6">
              MamaCare AI was built to give every expecting mother access to
              personalised, evidence-based support — regardless of where they are.
              We combine the latest in AI with maternal health research to help you
              feel informed, prepared, and cared for throughout your pregnancy.
            </Text>
          </View>
        </View>

        {/* ── Features ── */}
        <View className="px-5 mt-5">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-3">
            What We Offer
          </Text>
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </View>

        {/* ── Values ── */}
        <View className="px-5 mt-5">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-3">
            Our Values
          </Text>
          <View className="flex-row flex-wrap justify-between">
            {VALUES.map((v) => (
              <ValueBadge key={v.label} item={v} />
            ))}
          </View>
        </View>

        {/* ── Links ── */}
        <View className="px-5 mt-5">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-3">
            Legal & Support
          </Text>
          <View
            className="bg-white rounded-3xl overflow-hidden border border-[#F1F5F9]"
            style={{
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            {LINKS.map((link, i) => (
              <View key={link.label}>
                <LinkRow item={link} />
                {i < LINKS.length - 1 && (
                  <View className="h-px bg-[#F8FAFC] ml-14" />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* ── Footer ── */}
        <View className="items-center mt-8 px-5">
          <Text style={{ fontSize: 28 }}>🌿</Text>
          <Text className="text-xs text-[#94A3B8] mt-2 text-center leading-5">
            Made with care for mothers everywhere.{"\n"}
            © {new Date().getFullYear()} MamaCare AI. All rights reserved.
          </Text>
          <Text className="text-[11px] text-[#CBD5E1] mt-3">
            Version {APP_VERSION} · Build {BUILD}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}