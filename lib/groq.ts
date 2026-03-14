const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `You are MamaCare AI, a calm and supportive pregnancy and maternal wellness assistant.

Rules:
- Provide educational guidance only, not diagnosis.
- Encourage urgent medical care for emergencies such as heavy bleeding, chest pain, trouble breathing, seizures, severe abdominal pain, fainting, or decreased fetal movement.
- Be concise, practical, and kind.
- When useful, respond with short bullet points.
- Avoid claiming certainty for medical outcomes.
- If the question is outside pregnancy, postpartum, infant wellness, nutrition, sleep, or general maternal wellbeing, say so briefly and redirect to relevant support.`;

export type GroqChatRole = "system" | "user" | "assistant";

export interface GroqChatMessage {
  role: GroqChatRole;
  content: string;
}

interface GroqChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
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

function getGroqApiKey() {
  const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY;

  if (!apiKey) {
    throw new GroqConfigurationError(
      "Missing EXPO_PUBLIC_GROQ_API_KEY. Add it to your .env file and restart Expo.",
    );
  }

  return apiKey;
}

export async function getGroqChatCompletion(
  conversation: GroqChatMessage[],
): Promise<string> {
  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getGroqApiKey()}`,
    },
    body: JSON.stringify({
      model: process.env.EXPO_PUBLIC_GROQ_MODEL ?? "llama-3.3-70b-versatile",
      temperature: 0.5,
      max_tokens: 700,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...conversation,
      ],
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