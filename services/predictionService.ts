import { ProfileRow, SymptomLog } from "@/components/types/all_types";
import { getGroqChatCompletion } from "@/lib/groq";

export interface Insight {
  id: string;
  title: string;
  description: string;
  type: "risk" | "tip" | "info";
}

// ── Build a compact profile summary for the prompt ───────────────────────────

function buildProfileSummary(profile: ProfileRow, logs: SymptomLog[]): string {
  const lines: string[] = [];

  lines.push(`Name: ${profile.full_name}`);
  lines.push(`Age: ${profile.age ?? "unknown"}`);
  lines.push(`Pregnancy stage: ${profile.pregnancy_stage ?? "unknown"}`);

  if (profile.pregnancy_stage === "pregnant") {
    lines.push(
      `Current week: ${profile.current_week_of_pregnancy ?? "unknown"}`,
    );
    lines.push(`Trimester: ${profile.trimester ?? "unknown"}`);
    lines.push(`Due date: ${profile.due_date ?? "unknown"}`);
    lines.push(`First pregnancy: ${profile.first_pregnancy ? "yes" : "no"}`);
  }

  if (profile.preexisting_conditions?.length) {
    lines.push(
      `Preexisting conditions: ${profile.preexisting_conditions.join(", ")}`,
    );
  }

  if (profile.previous_pregnancy_conditions?.length) {
    lines.push(
      `Previous pregnancy conditions: ${profile.previous_pregnancy_conditions.join(", ")}`,
    );
  }

  if (profile.diet_type) {
    lines.push(`Diet: ${profile.diet_type}`);
  }

  if (profile.water_intake) {
    lines.push(`Daily water intake: ${profile.water_intake}`);
  }

  if (profile.blood_group) {
    lines.push(`Blood group: ${profile.blood_group}`);
  }

  if (profile.food_allergies?.length) {
    lines.push(`Food allergies: ${profile.food_allergies.join(", ")}`);
  }

  // ── Recent symptom logs summary ───────────────────────────────────────────
  if (logs.length > 0) {
    const recent = logs.slice(-7); // last 7 logs

    const allSymptoms = recent.flatMap((l) => l.symptoms);
    const uniqueSymptoms = [...new Set(allSymptoms)];
    if (uniqueSymptoms.length) {
      lines.push(`Recent symptoms (last 7 logs): ${uniqueSymptoms.join(", ")}`);
    }

    const severeLogs = recent.filter((l) => l.severity === "severe");
    if (severeLogs.length) {
      lines.push(`Severe symptom logs in last 7 entries: ${severeLogs.length}`);
    }

    const avgSleep =
      recent.reduce((sum, l) => sum + (l.sleep_hours ?? 0), 0) / recent.length;
    lines.push(`Average sleep (last 7 logs): ${avgSleep.toFixed(1)} hours`);

    const moods = recent.map((l) => l.mood).filter(Boolean);
    if (moods.length) {
      lines.push(`Recent moods: ${moods.join(", ")}`);
    }

    const avgPain =
      recent
        .filter((l) => l.pain_level)
        .reduce((sum, l) => sum + (l.pain_level ?? 0), 0) /
      (recent.filter((l) => l.pain_level).length || 1);
    if (avgPain > 0) {
      lines.push(`Average pain level (last 7 logs): ${avgPain.toFixed(1)}/10`);
    }
  } else {
    lines.push("No symptom logs recorded yet.");
  }

  return lines.join("\n");
}

// ── Call Groq and parse the JSON response ────────────────────────────────────

export async function generateInsights(
  profile: ProfileRow,
  logs: SymptomLog[] = [],
): Promise<Insight[]> {
  const profileSummary = buildProfileSummary(profile, logs);

  const systemPrompt = `You are MamaCare AI, a maternal health assistant. 
Analyze the user's health profile and recent symptom logs, then return a JSON array of 3–6 personalized health insights.

Each insight must follow this exact shape:
{
  "id": "unique-kebab-case-string",
  "title": "Short title (max 6 words)",
  "description": "1–2 sentence actionable advice tailored to this user.",
  "type": "risk" | "tip" | "info"
}

Rules:
- "risk" = a health concern that needs attention or monitoring
- "tip" = a positive actionable recommendation
- "info" = general educational information relevant to their stage
- Prioritize risks first, then tips, then info
- Be specific to this user's data — avoid generic advice
- Do NOT wrap in markdown or code fences
- Return ONLY the raw JSON array, nothing else`;

  const userMessage = `Here is the user's health profile:\n\n${profileSummary}\n\nGenerate personalized insights.`;

  try {
    const raw = await getGroqChatCompletion({
      conversation: [{ role: "user", content: userMessage }],
      customSystemPrompt: systemPrompt,
    });

    // Strip any accidental markdown fences before parsing
    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned) as Insight[];

    // Validate shape minimally before returning
    if (!Array.isArray(parsed)) throw new Error("Response is not an array");

    return parsed.filter(
      (item) =>
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.description === "string" &&
        ["risk", "tip", "info"].includes(item.type),
    );
  } catch (error) {
    console.error("generateInsights: failed to parse Groq response", error);
    // Graceful fallback — return a single info card rather than crashing
    return [
      {
        id: "fallback",
        title: "Insights Unavailable",
        description:
          "We couldn't generate insights right now. Please check your connection and try again.",
        type: "info",
      },
    ];
  }
}
