import { supabase } from "@/config/superbase";
import { useAuth } from "@/context/authContext";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ── Types

type WaterIntake = "less_than_1L" | "1_to_2L" | "2_to_3L" | "more_than_3L";
type Mood = "happy" | "sad" | "anxious" | "irritable" | "neutral";
type Severity = "mild" | "moderate" | "severe";

type SymptomLog = {
  id: string;
  date: string;
  symptoms: string[];
  pregnancy_week: number | null;
  severity: Severity | null;
  duration: string | null;
  notes: string | null;
  pain_level: number | null;
  pain_location: string | null;
  mood: Mood | null;
  sleep_hours: number | null;
  water_intake: WaterIntake | null;
  created_at: string;
};

// ── Constants

const MOOD_EMOJI: Record<Mood, string> = {
  happy: "😊",
  sad: "😔",
  anxious: "😰",
  irritable: "😤",
  neutral: "😐",
};

const MOOD_COLOR: Record<Mood, string> = {
  happy: "#6B8F71",
  sad: "#7B8FA1",
  anxious: "#C17B4E",
  irritable: "#B05C6E",
  neutral: "#9CA3AF",
};

const SEVERITY_COLOR: Record<Severity, string> = {
  mild: "#6B8F71",
  moderate: "#C17B4E",
  severe: "#B05C6E",
};

const SEVERITY_BG: Record<Severity, string> = {
  mild: "#E8EFE9",
  moderate: "#F5EBE0",
  severe: "#F5E0E8",
};

const WATER_LABEL: Record<WaterIntake, string> = {
  less_than_1L: "< 1L",
  "1_to_2L": "1–2L",
  "2_to_3L": "2–3L",
  more_than_3L: "> 3L",
};

const WATER_FILL: Record<WaterIntake, number> = {
  less_than_1L: 0.2,
  "1_to_2L": 0.45,
  "2_to_3L": 0.7,
  more_than_3L: 1.0,
};

const SCREEN_WIDTH = Dimensions.get("window").width;

// ── Helpers

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getTopSymptoms(logs: SymptomLog[]) {
  const counts: Record<string, number> = {};
  logs.forEach((log) => {
    log.symptoms.forEach((s) => {
      counts[s] = (counts[s] || 0) + 1;
    });
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
}

function getAvgPainLevel(logs: SymptomLog[]) {
  const withPain = logs.filter((l) => l.pain_level !== null);
  if (!withPain.length) return null;
  const avg =
    withPain.reduce((s, l) => s + (l.pain_level || 0), 0) / withPain.length;
  return Math.round(avg * 10) / 10;
}

function getAvgSleep(logs: SymptomLog[]) {
  const withSleep = logs.filter((l) => l.sleep_hours !== null);
  if (!withSleep.length) return null;
  const avg =
    withSleep.reduce((s, l) => s + (l.sleep_hours || 0), 0) / withSleep.length;
  return Math.round(avg * 10) / 10;
}

function getMoodDistribution(logs: SymptomLog[]) {
  const counts: Partial<Record<Mood, number>> = {};
  logs.forEach((l) => {
    if (l.mood) counts[l.mood] = (counts[l.mood] || 0) + 1;
  });
  return counts;
}

// ── Sub-components

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
}) {
  return (
    <View
      className="flex-1 rounded-2xl p-4"
      style={{
        backgroundColor: accent || "#F0F4F1",
        minWidth: (SCREEN_WIDTH - 56) / 2,
      }}
    >
      <Text className="text-xs font-medium text-muted mb-1">{label}</Text>
      <Text className="text-2xl font-bold text-dark">{value}</Text>
      {sub ? <Text className="text-xs text-muted mt-0.5">{sub}</Text> : null}
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <Text className="text-base font-semibold text-dark mb-3 mt-5">{title}</Text>
  );
}

function SymptomBar({
  name,
  count,
  max,
}: {
  name: string;
  count: number;
  max: number;
}) {
  const fill = max > 0 ? count / max : 0;
  return (
    <View className="mb-3">
      <View className="flex-row justify-between mb-1">
        <Text className="text-sm text-dark">{name}</Text>
        <Text className="text-sm text-muted">{count}×</Text>
      </View>
      <View className="h-2 rounded-full bg-background overflow-hidden">
        <View
          className="h-2 rounded-full"
          style={{
            width: `${Math.round(fill * 100)}%`,
            backgroundColor: "#6B8F71",
          }}
        />
      </View>
    </View>
  );
}

function MoodDots({
  distribution,
  total,
}: {
  distribution: Partial<Record<Mood, number>>;
  total: number;
}) {
  const moods: Mood[] = ["happy", "neutral", "anxious", "irritable", "sad"];
  return (
    <View className="flex-row justify-between">
      {moods.map((mood) => {
        const count = distribution[mood] || 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <View key={mood} className="items-center flex-1">
            <Text style={{ fontSize: 26 }}>{MOOD_EMOJI[mood]}</Text>
            <Text
              className="text-xs font-semibold mt-1"
              style={{ color: MOOD_COLOR[mood] }}
            >
              {pct}%
            </Text>
            <Text className="text-xs text-muted capitalize">{mood}</Text>
          </View>
        );
      })}
    </View>
  );
}

function PainGauge({ level }: { level: number }) {
  const pct = level / 10;
  const color = pct < 0.4 ? "#6B8F71" : pct < 0.7 ? "#C17B4E" : "#B05C6E";
  return (
    <View className="items-center">
      <View className="w-full h-3 rounded-full bg-background overflow-hidden mb-2">
        <View
          className="h-3 rounded-full"
          style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: color }}
        />
      </View>
      <Text className="text-xs text-muted">
        {level} / 10 average pain level
      </Text>
    </View>
  );
}

function SleepBar({ hours }: { hours: number }) {
  const ideal = 8;
  const pct = Math.min(hours / ideal, 1);
  const color = pct >= 0.875 ? "#6B8F71" : pct >= 0.625 ? "#C17B4E" : "#B05C6E";
  return (
    <View className="items-center">
      <View className="w-full h-3 rounded-full bg-background overflow-hidden mb-2">
        <View
          className="h-3 rounded-full"
          style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: color }}
        />
      </View>
      <Text className="text-xs text-muted">
        {hours} hrs avg · recommended 8 hrs
      </Text>
    </View>
  );
}

function WaterRing({ intake }: { intake: WaterIntake }) {
  const fill = WATER_FILL[intake];
  const size = 72;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * fill;
  return (
    <View className="items-center">
      <View style={{ width: size, height: size }}>
        {/* Background circle */}
        <View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: "#E8EFE9",
          }}
        />
        {/* We use a simple arc approximation with View rotation */}
        <View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: "#6B8F71",
            borderRightColor: fill < 0.75 ? "transparent" : "#6B8F71",
            borderBottomColor: fill < 0.5 ? "transparent" : "#6B8F71",
            borderLeftColor: fill < 0.25 ? "transparent" : "#6B8F71",
            transform: [{ rotate: "-90deg" }],
          }}
        />
        <View className="absolute inset-0 items-center justify-center">
          <Text className="text-xs font-bold text-dark">
            {WATER_LABEL[intake]}
          </Text>
        </View>
      </View>
      <Text className="text-xs text-muted mt-2">Most recent</Text>
    </View>
  );
}

function LogCard({ log }: { log: SymptomLog }) {
  return (
    <View className="bg-card rounded-2xl p-4 mb-3 border border-gray-100">
      {/* Header row */}
      <View className="flex-row justify-between items-center mb-3">
        <View>
          <Text className="text-sm font-semibold text-dark">
            {formatDate(log.date)}
          </Text>
          {log.pregnancy_week ? (
            <Text className="text-xs text-muted">
              Week {log.pregnancy_week}
            </Text>
          ) : null}
        </View>
        <View className="flex-row items-center gap-2">
          {log.mood ? (
            <Text style={{ fontSize: 20 }}>{MOOD_EMOJI[log.mood]}</Text>
          ) : null}
          {log.severity ? (
            <View
              className="px-2 py-0.5 rounded-full"
              style={{ backgroundColor: SEVERITY_BG[log.severity] }}
            >
              <Text
                className="text-xs font-semibold capitalize"
                style={{ color: SEVERITY_COLOR[log.severity] }}
              >
                {log.severity}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Symptoms */}
      <View className="flex-row flex-wrap gap-1.5 mb-3">
        {log.symptoms.map((s) => (
          <View key={s} className="bg-background px-2.5 py-1 rounded-full">
            <Text className="text-xs text-dark">{s}</Text>
          </View>
        ))}
      </View>

      {/* Stats row */}
      <View className="flex-row gap-4">
        {log.pain_level !== null ? (
          <View className="flex-row items-center gap-1">
            <Text className="text-xs text-muted">Pain</Text>
            <Text className="text-xs font-semibold text-dark">
              {log.pain_level}/10
            </Text>
          </View>
        ) : null}
        {log.sleep_hours !== null ? (
          <View className="flex-row items-center gap-1">
            <Text className="text-xs text-muted">Sleep</Text>
            <Text className="text-xs font-semibold text-dark">
              {log.sleep_hours}h
            </Text>
          </View>
        ) : null}
        {log.water_intake ? (
          <View className="flex-row items-center gap-1">
            <Text className="text-xs text-muted">Water</Text>
            <Text className="text-xs font-semibold text-dark">
              {WATER_LABEL[log.water_intake]}
            </Text>
          </View>
        ) : null}
        {log.pain_location ? (
          <View className="flex-row items-center gap-1">
            <Text className="text-xs text-muted">Location</Text>
            <Text className="text-xs font-semibold text-dark">
              {log.pain_location}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Notes */}
      {log.notes ? (
        <Text className="text-xs text-muted mt-2 italic" numberOfLines={2}>
          &quot;{log.notes}&quot;
        </Text>
      ) : null}
    </View>
  );
}

// ── Main screen

type Tab = "overview" | "logs";

export default function AnalyticsScreen() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");

  async function fetchSymptomLogs(userId: string) {
    const { data, error } = await supabase
      .from("symptom_logs")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });

    if (error) throw error;

    return (data as SymptomLog[]) || [];
  }

  const {
    data: logs = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["symptom-logs", user?.id],
    queryFn: () => fetchSymptomLogs(user!.id),
    enabled: !!user?.id, // only run when user exists
    staleTime: 1000 * 60 * 5, // 5 minutes (no refetch during this time)
  });

  const topSymptoms = getTopSymptoms(logs);
  const maxCount = topSymptoms[0]?.[1] || 1;
  const avgPain = getAvgPainLevel(logs);
  const avgSleep = getAvgSleep(logs);
  const moodDist = getMoodDistribution(logs);
  const logsWithMood = logs.filter((l) => l.mood).length;
  const latestWater = logs.find((l) => l.water_intake)?.water_intake;
  const severityCounts = {
    mild: logs.filter((l) => l.severity === "mild").length,
    moderate: logs.filter((l) => l.severity === "moderate").length,
    severe: logs.filter((l) => l.severity === "severe").length,
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="px-5 pt-14 pb-4 bg-background">
        <View className="flex-row items-center justify-between mb-1">
          <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
            <Text className="text-2xl text-dark">←</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => refetch()} className="p-1">
            <Text className="text-sm text-primary font-medium">Refresh</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-2xl font-bold text-dark">Symptom Analytics</Text>
        <Text className="text-sm text-muted mt-0.5">
          {logs.length} logs recorded
        </Text>
      </View>

      {/* Tab switcher */}
      <View className="flex-row mx-5 mb-2 bg-card rounded-xl p-1 border border-gray-100">
        {(["overview", "logs"] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            className={`flex-1 py-2 rounded-lg items-center ${tab === t ? "bg-primary" : ""}`}
          >
            <Text
              className={`text-sm font-semibold capitalize ${tab === t ? "text-white" : "text-muted"}`}
            >
              {t === "overview" ? "Overview" : "All Logs"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#6C63FF" size="large" />
          <Text className="text-sm text-muted mt-3">Loading your logs…</Text>
        </View>
      ) : logs.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text style={{ fontSize: 48 }}>📋</Text>
          <Text className="text-lg font-semibold text-dark text-center mt-4">
            No logs yet
          </Text>
          <Text className="text-sm text-muted text-center mt-2">
            Start tracking your symptoms to see your analytics here.
          </Text>
        </View>
      ) : tab === "overview" ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary stats */}
          <SectionTitle title="Summary" />
          <View className="flex-row gap-3 flex-wrap">
            <StatCard
              label="Total Logs"
              value={logs.length}
              sub="entries recorded"
              accent="#EEF0FB"
            />
            <StatCard
              label="Unique Symptoms"
              value={
                Object.keys(
                  getTopSymptoms(logs).reduce(
                    (acc, [k]) => ({ ...acc, [k]: 1 }),
                    {},
                  ),
                ).length || "—"
              }
              sub="types logged"
              accent="#F0F4F1"
            />
          </View>
          <View className="flex-row gap-3 mt-3 flex-wrap">
            <StatCard
              label="Avg Pain Level"
              value={avgPain !== null ? `${avgPain}/10` : "—"}
              sub={
                avgPain !== null
                  ? avgPain < 4
                    ? "Low range"
                    : avgPain < 7
                      ? "Moderate"
                      : "High"
                  : "No data"
              }
              accent={
                avgPain !== null
                  ? avgPain < 4
                    ? "#E8EFE9"
                    : avgPain < 7
                      ? "#F5EBE0"
                      : "#F5E0E8"
                  : "#F6F7FB"
              }
            />
            <StatCard
              label="Avg Sleep"
              value={avgSleep !== null ? `${avgSleep}h` : "—"}
              sub={
                avgSleep !== null
                  ? avgSleep >= 7
                    ? "On track"
                    : "Below target"
                  : "No data"
              }
              accent={
                avgSleep !== null
                  ? avgSleep >= 7
                    ? "#E8EFE9"
                    : "#F5EBE0"
                  : "#F6F7FB"
              }
            />
          </View>

          {/* Severity breakdown */}
          <SectionTitle title="Severity Breakdown" />
          <View className="flex-row gap-3">
            {(["mild", "moderate", "severe"] as Severity[]).map((s) => (
              <View
                key={s}
                className="flex-1 rounded-2xl p-3 items-center"
                style={{ backgroundColor: SEVERITY_BG[s] }}
              >
                <Text
                  className="text-xl font-bold"
                  style={{ color: SEVERITY_COLOR[s] }}
                >
                  {severityCounts[s]}
                </Text>
                <Text
                  className="text-xs font-medium capitalize mt-0.5"
                  style={{ color: SEVERITY_COLOR[s] }}
                >
                  {s}
                </Text>
              </View>
            ))}
          </View>

          {/* Top symptoms */}
          {topSymptoms.length > 0 && (
            <>
              <SectionTitle title="Top Symptoms" />
              <View className="bg-card rounded-2xl p-4 border border-gray-100">
                {topSymptoms.map(([name, count]) => (
                  <SymptomBar
                    key={name}
                    name={name}
                    count={count}
                    max={maxCount}
                  />
                ))}
              </View>
            </>
          )}

          {/* Mood */}
          {logsWithMood > 0 && (
            <>
              <SectionTitle title="Mood Distribution" />
              <View className="bg-card rounded-2xl p-4 border border-gray-100">
                <MoodDots distribution={moodDist} total={logsWithMood} />
              </View>
            </>
          )}

          {/* Pain */}
          {avgPain !== null && (
            <>
              <SectionTitle title="Average Pain Level" />
              <View className="bg-card rounded-2xl p-4 border border-gray-100">
                <PainGauge level={avgPain} />
              </View>
            </>
          )}

          {/* Sleep */}
          {avgSleep !== null && (
            <>
              <SectionTitle title="Average Sleep" />
              <View className="bg-card rounded-2xl p-4 border border-gray-100">
                <SleepBar hours={avgSleep} />
              </View>
            </>
          )}

          {/* Water intake */}
          {latestWater && (
            <>
              <SectionTitle title="Water Intake" />
              <View className="bg-card rounded-2xl p-4 border border-gray-100 items-center">
                <WaterRing intake={latestWater} />
              </View>
            </>
          )}
        </ScrollView>
      ) : (
        // All Logs tab
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 40,
            paddingTop: 8,
          }}
          showsVerticalScrollIndicator={false}
        >
          {logs.map((log) => (
            <LogCard key={log.id} log={log} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
