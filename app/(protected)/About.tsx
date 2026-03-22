import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Constants ─────────────────────────────────────────────────────────────────

const SCREEN_WIDTH = Dimensions.get("window").width;

const STEPS = [
  {
    number: "01",
    icon: "🌱",
    title: "Create your profile",
    color: "#6B8F71",
    bg: "#EDF4EE",
    dark: "#2D4A35",
    desc: "Sign up and tell us about yourself — your pregnancy stage, health background, dietary preferences, and any conditions we should know about.",
    details: [
      "Takes about 3 minutes",
      "All information is encrypted",
      "You can update it anytime",
    ],
  },
  {
    number: "02",
    icon: "🤖",
    title: "AI learns your needs",
    color: "#6B7FD4",
    bg: "#EEF0FB",
    dark: "#2D3A7A",
    desc: "MamaCare AI reads your profile and builds a personalised care model — adjusting recommendations as your pregnancy progresses week by week.",
    details: [
      "Updates every week automatically",
      "Considers your trimester & conditions",
      "Adapts to your logged symptoms",
    ],
  },
  {
    number: "03",
    icon: "🍽️",
    title: "Get your meal plans",
    color: "#D4842A",
    bg: "#FEF6EC",
    dark: "#7A3D0A",
    desc: "Receive daily meal suggestions built around your nutritional needs, food restrictions, and allergies. Track what you eat and mark meals as completed.",
    details: [
      "Breakfast, lunch, dinner & snacks",
      "Iron, folate & calcium focused",
      "Respects your dietary restrictions",
    ],
  },
  {
    number: "04",
    icon: "📋",
    title: "Log your symptoms",
    color: "#B05C6E",
    bg: "#F5E0E8",
    dark: "#6B1F33",
    desc: "Record how you feel each day — symptoms, mood, sleep hours, pain levels, and water intake. Build a health diary your doctor will appreciate.",
    details: [
      "12 tracked symptom types",
      "Pain location & severity",
      "Mood & sleep tracking",
    ],
  },
  {
    number: "05",
    icon: "📊",
    title: "Review your analytics",
    color: "#4E8FA8",
    bg: "#E0F0F5",
    dark: "#1A4A5A",
    desc: "See patterns in your health data over time. Spot recurring symptoms, track nutrition totals, and monitor your mood distribution across weeks.",
    details: [
      "Top symptom frequency",
      "Daily calorie & macro totals",
      "Mood & sleep trends",
    ],
  },
  {
    number: "06",
    icon: "💡",
    title: "Read your daily tips",
    color: "#8F6BAA",
    bg: "#F0EAFF",
    dark: "#3D1F5A",
    desc: "Each day brings new, evidence-based health tips matched to your current pregnancy week, trimester, and any flagged conditions in your profile.",
    details: [
      "Week-specific guidance",
      "Nutrition, movement & wellness",
      "Condition-aware content",
    ],
  },
];

const FAQS = [
  {
    q: "Is my health data safe?",
    a: "Yes. All your data is encrypted at rest and in transit. We use Supabase with row-level security, meaning only you can access your records. We never sell or share your data.",
  },
  {
    q: "Can I use MamaCare AI if I'm not currently pregnant?",
    a: "Absolutely. You can set your stage to 'Trying to Conceive', 'Postpartum', or 'General Wellness'. The app adapts its tips and tracking to your current stage.",
  },
  {
    q: "How accurate is the AI?",
    a: "MamaCare AI provides personalised guidance based on your profile and evidence-based maternal health content. It is not a substitute for medical advice — always consult your doctor for clinical decisions.",
  },
  {
    q: "Can I update my profile after onboarding?",
    a: "Yes, at any time. Go to Profile → Edit Personal Info, Pregnancy Details, or Health Conditions to update any of your information.",
  },
  {
    q: "Does the app work offline?",
    a: "Some features like viewing saved meal plans and past logs work offline. AI-generated tips and new meal suggestions require an internet connection.",
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function StepCard({ step, index, isLast }: {
  step: typeof STEPS[number];
  index: number;
  isLast: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const anim = useRef(new Animated.Value(1)).current;

  function handlePress() {
    Animated.sequence([
      Animated.timing(anim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    setExpanded((e) => !e);
  }

  return (
    <View className="flex-row">
      {/* Timeline spine */}
      <View className="items-center" style={{ width: 48 }}>
        {/* Number bubble */}
        <View
          className="w-10 h-10 rounded-full items-center justify-center z-10"
          style={{ backgroundColor: step.color }}
        >
          <Text className="text-xs font-bold text-white">{step.number}</Text>
        </View>
        {/* Connector line */}
        {!isLast && (
          <View
            className="flex-1 w-0.5 mt-1"
            style={{ backgroundColor: step.color + "30", minHeight: 24 }}
          />
        )}
      </View>

      {/* Card */}
      <Animated.View
        style={{ transform: [{ scale: anim }], flex: 1, marginLeft: 12, marginBottom: isLast ? 0 : 16 }}
      >
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={handlePress}
          className="rounded-3xl overflow-hidden"
          style={{
            backgroundColor: step.bg,
            borderWidth: 1.5,
            borderColor: step.color + "25",
          }}
        >
          {/* Card header */}
          <View className="flex-row items-center p-4 gap-3">
            <View
              className="w-12 h-12 rounded-2xl items-center justify-center"
              style={{ backgroundColor: step.color + "20" }}
            >
              <Text style={{ fontSize: 24 }}>{step.icon}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold" style={{ color: step.dark }}>
                {step.title}
              </Text>
              <Text className="text-xs mt-0.5" style={{ color: step.color }}>
                Step {step.number}
              </Text>
            </View>
            <View
              className="w-7 h-7 rounded-full items-center justify-center"
              style={{ backgroundColor: step.color + "18" }}
            >
              <Ionicons
                name={expanded ? "chevron-up" : "chevron-down"}
                size={14}
                color={step.color}
              />
            </View>
          </View>

          {/* Description — always visible */}
          <View className="px-4 pb-4">
            <Text className="text-xs text-[#475569] leading-5">{step.desc}</Text>
          </View>

          {/* Expanded details */}
          {expanded && (
            <View
              className="mx-4 mb-4 rounded-2xl p-3"
              style={{ backgroundColor: step.color + "12" }}
            >
              {step.details.map((d) => (
                <View key={d} className="flex-row items-center gap-2 mb-1.5 last:mb-0">
                  <View
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: step.color }}
                  />
                  <Text className="text-xs font-medium" style={{ color: step.dark }}>
                    {d}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function FaqItem({ item, isLast }: { item: typeof FAQS[number]; isLast: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <View>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setOpen((o) => !o)}
        className="flex-row items-start px-4 py-4 gap-3"
      >
        <View className="flex-1">
          <Text className="text-sm font-semibold text-[#0F172A]">{item.q}</Text>
          {open && (
            <Text className="text-xs text-[#64748B] mt-2 leading-5">{item.a}</Text>
          )}
        </View>
        <View className="mt-0.5">
          <Ionicons
            name={open ? "remove-circle-outline" : "add-circle-outline"}
            size={20}
            color={open ? "#6B8F71" : "#CBD5E1"}
          />
        </View>
      </TouchableOpacity>
      {!isLast && <View className="h-px bg-[#F3F1EC] ml-4" />}
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function HowItWorksScreen() {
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
        <Text className="text-base font-bold text-[#0F172A]">How It Works</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View
          className="mx-4 mt-5 rounded-3xl p-6 overflow-hidden"
          style={{ backgroundColor: "#2D4A35" }}
        >
          {/* Decorative blobs */}
          <View style={{
            position: "absolute", top: -24, right: -24,
            width: 100, height: 100, borderRadius: 50,
            backgroundColor: "rgba(255,255,255,0.06)",
          }} />
          <View style={{
            position: "absolute", bottom: -16, left: 60,
            width: 70, height: 70, borderRadius: 35,
            backgroundColor: "rgba(255,255,255,0.04)",
          }} />

          <View className="w-14 h-14 rounded-2xl items-center justify-center mb-4"
            style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          >
            <Text style={{ fontSize: 28 }}>🌿</Text>
          </View>

          <Text className="text-xl font-bold text-white mb-2">
            Your care, personalised
          </Text>
          <Text className="text-sm text-white/60 leading-5">
            MamaCare AI works in six simple steps to turn your health data into
            meaningful, personalised support — every single day.
          </Text>

          {/* Stat pills */}
          <View className="flex-row gap-2 mt-4 flex-wrap">
            {[
              { val: "6", label: "core features" },
              { val: "40", label: "weeks tracked" },
              { val: "12", label: "symptom types" },
            ].map(({ val, label }) => (
              <View
                key={label}
                className="px-3 py-2 rounded-2xl"
                style={{ backgroundColor: "rgba(255,255,255,0.10)" }}
              >
                <Text className="text-base font-bold text-white">{val}</Text>
                <Text className="text-[10px] text-white/50">{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Steps ── */}
        <View className="px-5 mt-6 mb-2">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-4">
            Step by Step
          </Text>
          <Text className="text-xs text-[#94A3B8] mb-5 -mt-2">
            Tap any step to expand details.
          </Text>

          {STEPS.map((step, i) => (
            <StepCard
              key={step.number}
              step={step}
              index={i}
              isLast={i === STEPS.length - 1}
            />
          ))}
        </View>

        {/* ── Quick Tips banner ── */}
        <View className="mx-4 mt-5 rounded-3xl p-5"
          style={{ backgroundColor: "#F0EAFF", borderWidth: 1, borderColor: "#8F6BAA20" }}
        >
          <View className="flex-row items-center gap-3 mb-3">
            <View className="w-10 h-10 rounded-2xl items-center justify-center"
              style={{ backgroundColor: "#8F6BAA18" }}
            >
              <Text style={{ fontSize: 20 }}>⚡</Text>
            </View>
            <Text className="text-sm font-bold text-[#3D1F5A]">Pro tips</Text>
          </View>
          {[
            "Log symptoms daily for the richest analytics.",
            "Update your pregnancy week each Monday for fresh tips.",
            "Mark meals as eaten to track your daily nutrition totals.",
            "Check your analytics weekly to spot recurring patterns.",
          ].map((tip) => (
            <View key={tip} className="flex-row items-start gap-2 mb-2 last:mb-0">
              <Text className="text-[#8F6BAA] mt-0.5">›</Text>
              <Text className="text-xs text-[#4A2D6B] leading-5 flex-1">{tip}</Text>
            </View>
          ))}
        </View>

        {/* ── FAQ ── */}
        <View className="px-5 mt-6">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] mb-3">
            Frequently Asked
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
            {FAQS.map((faq, i) => (
              <FaqItem key={faq.q} item={faq} isLast={i === FAQS.length - 1} />
            ))}
          </View>
        </View>

        {/* ── Footer CTA ── */}
        <View className="mx-4 mt-6 rounded-3xl p-5 items-center"
          style={{ backgroundColor: "#EDF4EE", borderWidth: 1, borderColor: "#6B8F7120" }}
        >
          <Text style={{ fontSize: 32 }}>🤰</Text>
          <Text className="text-base font-bold text-[#2D4A35] mt-3 mb-1 text-center">
            Ready to get started?
          </Text>
          <Text className="text-xs text-[#64748B] text-center leading-5 mb-4">
            Your personalised pregnancy companion is waiting. Complete your profile to unlock all features.
          </Text>
          <TouchableOpacity
            className="bg-[#6B8F71] px-8 py-3 rounded-2xl"
            onPress={() => router.push("/(protected)/profile/Profiledata" as any)}
            activeOpacity={0.85}
          >
            <Text className="text-white text-sm font-bold">Complete My Profile →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}