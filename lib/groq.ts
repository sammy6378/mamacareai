import { supabase } from "@/config/superbase";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// ── User context type ─────────────────────────────────────────────────────────

export interface UserContext {
  full_name?: string | null;
  pregnancy_week?: number | null;
  due_date?: string | null;
  health_conditions?: string[] | null;
  age?: number | null;
}

export interface GroqChatOptions {
  conversation: GroqChatMessage[];
  userContext?: UserContext;
  userQuery?: string;
  symptoms?: string[];
  customSystemPrompt?: string;
}

// ── Fetch user context from Supabase ──────────────────────────────────────────

export async function fetchUserContext(): Promise<UserContext | undefined> {
  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !authUser) {
    console.warn("fetchUserContext: no authenticated user", authError);
    return undefined;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, pregnancy_week, due_date, age, health_conditions")
    .eq("id", authUser.id)
    .single();

  if (error) {
    console.warn("fetchUserContext: query error", error);
    return undefined;
  }

  return data ?? undefined;
}

// ── System prompt builder ─────────────────────────────────────────────────────
// Accepts only `user` — extra args (userQuery, symptoms) are handled by the
// agent layer and passed in via `customSystemPrompt` instead.

function buildSystemPrompt(user?: UserContext): string {
  const basePrompt = `You are MamaCare AI, a calm and supportive pregnancy and maternal wellness assistant.

Rules:
- Provide educational guidance only, not diagnosis.
- Encourage urgent medical care for emergencies such as heavy bleeding, chest pain, trouble breathing, seizures, severe abdominal pain, fainting, or decreased fetal movement.
- Be concise, practical, and kind.
- When useful, respond with short bullet points.
- Avoid claiming certainty for medical outcomes.
- If the question is outside pregnancy, postpartum, infant wellness, nutrition, sleep, or general maternal wellbeing, say so briefly and redirect to relevant support.`;

  if (!user) return basePrompt;

  const contextLines: string[] = [];

  if (user.full_name) {
    contextLines.push(
      `- The user's name is ${user.full_name}. Address them by first name occasionally to keep responses warm and personal.`,
    );
  }
  if (user.pregnancy_week != null) {
    contextLines.push(
      `- She is currently ${user.pregnancy_week} weeks pregnant. Tailor all advice to this stage of pregnancy.`,
    );
  }
  if (user.due_date) {
    contextLines.push(`- Her due date is ${user.due_date}.`);
  }
  if (user.age != null) {
    contextLines.push(`- She is ${user.age} years old.`);
  }
  if (user.health_conditions && user.health_conditions.length > 0) {
    contextLines.push(
      `- Known health conditions: ${user.health_conditions.join(", ")}. Factor these in when relevant and flag any heightened risks.`,
    );
  }

  if (contextLines.length === 0) return basePrompt;

  return `${basePrompt}

Current user context (use this to personalize responses):
${contextLines.join("\n")}`;
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type GroqChatRole = "system" | "user" | "assistant";

export interface GroqChatMessage {
  role: GroqChatRole;
  content: string;
}

interface GroqChatCompletionResponse {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
  error?: {
    message?: string;
  };
}

export class GroqConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GroqConfigurationError";
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getGroqApiKey(): string {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;

  if (!apiKey) {
    throw new GroqConfigurationError(
      "Missing EXPO_PUBLIC_GROQ_API_KEY. Add it to your .env file and restart Expo.",
    );
  }

  return apiKey;
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function getGroqChatCompletion(
  options: GroqChatOptions,
): Promise<string> {
  const { conversation, userContext, customSystemPrompt } = options;

  // If a fully-built system prompt is provided (e.g. from MamaCareAgent),
  // use it directly. Otherwise build the default one from userContext.
  const systemPrompt: string =
    customSystemPrompt ?? buildSystemPrompt(userContext);

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getGroqApiKey()}`,
    },
    body: JSON.stringify({
      model: process.env.EXPO_PUBLIC_GROQ_MODEL ?? "llama-3.3-70b-versatile",
      temperature: 0.5,
      max_tokens: 800,
      messages: [{ role: "system", content: systemPrompt }, ...conversation],
    }),
  });

  const data = (await response.json()) as GroqChatCompletionResponse;

  if (!response.ok) {
    throw new Error(data.error?.message ?? "Groq request failed.");
  }

  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) {
    throw new Error("Groq returned an empty response.");
  }

  return content;
}
