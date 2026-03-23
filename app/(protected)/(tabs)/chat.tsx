import {
  fetchUserContext,
  getGroqChatCompletion,
  GroqConfigurationError,
  type GroqChatMessage,
  type UserContext,
} from "@/lib/groq";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Markdown from "react-native-markdown-display";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Types ─────────────────────────────────────────────────────────────────────

type Role = "ai" | "user";

interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const formatAIText = (text: string) =>
  text
    .replace(/•/g, "-")
    .replace(/(#+\s.*)/g, "$1\n")
    .replace(/\n{2,}/g, "\n\n")
    .trim();

function getFirstName(fullName?: string | null): string {
  if (!fullName) return "there";
  return fullName.split(" ")[0];
}

function buildGreeting(user?: UserContext): string {
  const firstName = getFirstName(user?.full_name);
  const weekNote =
    user?.pregnancy_week != null
      ? ` You're at week ${user.pregnancy_week} — exciting times!`
      : "";
  return `Hi ${firstName}! 👋 I'm here to support your journey.${weekNote} How are you and your little one feeling today?`;
}

// ── Subcomponents ─────────────────────────────────────────────────────────────

function SafetyBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <View
      className="mx-4 mt-4 mb-2 rounded-2xl p-4"
      style={{
        backgroundColor: "#F8F7F4",
        borderWidth: 1,
        borderColor: "#E2E0DA",
      }}
    >
      <View className="flex-row items-start">
        <View className="w-8 h-8 rounded-full bg-[#E8EFE9] items-center justify-center mr-3 mt-0.5">
          <Ionicons name="shield-outline" size={16} color="#6B8F71" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-[#0F172A] mb-1">
            Safety Notice
          </Text>
          <Text className="text-xs text-[#64748B] leading-4">
            MamaCare AI provides general information, not medical advice.
            Consult a doctor for emergencies.
          </Text>
          <TouchableOpacity className="mt-2">
            <Text className="text-xs font-semibold text-[#6B8F71]">
              Learn more
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={() => setDismissed(true)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="close" size={16} color="#94A3B8" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isAI = message.role === "ai";

  return (
    <View
      className={`flex-row items-end mb-4 px-2 w-full ${
        isAI ? "justify-start" : "justify-end"
      }`}
    >
      {isAI && (
        <View className="w-8 h-8 rounded-full bg-[#6B8F71] items-center justify-center mr-2 mb-0.5">
          <Ionicons name="sparkles" size={14} color="#fff" />
        </View>
      )}

      <View className="min-w-[60%] max-w-[78%]">
        <Text
          className={`text-[10px] font-semibold uppercase tracking-widest mb-1 ${
            isAI ? "text-[#94A3B8]" : "text-right text-[#94A3B8]"
          }`}
        >
          {isAI ? "MamaCare AI" : "You"}
        </Text>

        <View
          className={`rounded-2xl px-4 py-3 ${
            isAI ? "bg-white rounded-tl-sm" : "bg-[#6B8F71] rounded-tr-sm"
          }`}
          style={
            isAI
              ? {
                  shadowColor: "#0F172A",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.06,
                  shadowRadius: 4,
                  elevation: 2,
                }
              : undefined
          }
        >
          <Markdown
            style={{
              body: {
                color: isAI ? "#1E293B" : "#FFFFFF",
                fontSize: 15,
                lineHeight: 22,
              },
              paragraph: { marginTop: 0, marginBottom: 10 },
              heading1: {
                fontSize: 18,
                fontWeight: "700",
                marginBottom: 8,
                color: isAI ? "#0F172A" : "#FFFFFF",
              },
              heading2: {
                fontSize: 16,
                fontWeight: "700",
                marginBottom: 6,
                color: isAI ? "#0F172A" : "#FFFFFF",
              },
              strong: {
                fontWeight: "700",
                color: isAI ? "#0F172A" : "#FFFFFF",
              },
              bullet_list: { marginTop: 6, marginBottom: 10 },
              list_item: {
                flexDirection: "row",
                alignItems: "flex-start",
                marginBottom: 6,
              },
              bullet_list_icon: { color: "#6B8F71", marginRight: 6 },
              code_block: {
                backgroundColor: "#F1F5F9",
                padding: 10,
                borderRadius: 8,
                marginVertical: 6,
              },
              code_inline: {
                backgroundColor: "#E2E8F0",
                paddingHorizontal: 4,
                borderRadius: 4,
              },
            }}
          >
            {formatAIText(message.text)}
          </Markdown>
        </View>
      </View>

      {!isAI && (
        <View className="w-8 h-8 rounded-full bg-[#E8EFE9] items-center justify-center ml-2 mb-0.5">
          <Ionicons name="person" size={14} color="#6B8F71" />
        </View>
      )}
    </View>
  );
}

function TypingIndicator() {
  return (
    <View className="flex-row items-end mb-4 px-4">
      <View className="w-8 h-8 rounded-full bg-[#6B8F71] items-center justify-center mr-2">
        <Ionicons name="sparkles" size={14} color="#fff" />
      </View>
      <View
        className="bg-white rounded-2xl rounded-tl-sm px-4 py-3"
        style={{
          shadowColor: "#0F172A",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.06,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <View className="flex-row space-x-1 items-center h-5">
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              className="w-2 h-2 rounded-full bg-[#94A3B8]"
              style={{ opacity: 0.4 + i * 0.2 }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

// ── Suggested prompts ─────────────────────────────────────────────────────────

const SUGGESTED = [
  "What foods should I avoid?",
  "Is mild cramping normal?",
  "Tips for better sleep?",
  "Safe exercises for week 22?",
];

// ── Screen ────────────────────────────────────────────────────────────────────

export default function Chat() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<KeyboardAwareScrollView>(null);

  const [userContext, setUserContext] = useState<UserContext | undefined>();
  const [contextLoaded, setContextLoaded] = useState(false);

  // ── Initial greeting placeholder (before profile loads) ──────────────────
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      text: "Hi there! 👋 I'm here to support your journey. How are you and your little one feeling today?",
      timestamp: new Date(),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggested, setShowSuggested] = useState(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  // ── Fetch user profile on mount ───────────────────────────────────────────
  useEffect(() => {
    async function loadProfile() {
      const context = await fetchUserContext();
      setUserContext(context);
      setContextLoaded(true);

      // Update the greeting with real name once profile is loaded
      setMessages((prev) => {
        if (prev[0]?.id !== "1") return prev;
        return [
          { ...prev[0], text: buildGreeting(context) },
          ...prev.slice(1),
        ];
      });
    }

    loadProfile();
  }, []);

  // ── Auto-scroll on new messages ───────────────────────────────────────────
  useEffect(() => {
    const timeoutId = setTimeout(
      () => scrollRef.current?.scrollToEnd(true),
      100,
    );
    return () => clearTimeout(timeoutId);
  }, [messages, loading]);

  // ── Send message ──────────────────────────────────────────────────────────
  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    setInput("");
    setShowSuggested(false);
    setErrorText(null);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: content,
      timestamp: new Date(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const conversation: GroqChatMessage[] = nextHistory.map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

      // Pass userContext so every reply is personalized
      const reply = await getGroqChatCompletion(conversation, userContext);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "ai",
          text: reply,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      const message =
        error instanceof GroqConfigurationError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Sorry, I had trouble connecting. Please try again.";

      setErrorText(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View
        className="flex-row items-center justify-between px-2 bg-background"
        style={{ paddingTop: insets.top + 12, paddingBottom: 12 }}
      >
        <Text className="text-base font-bold text-[#0F172A]">
          Ask MamaCare AI
        </Text>
        <TouchableOpacity>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color="#0F172A"
          />
        </TouchableOpacity>
      </View>

      <SafetyBanner />

      {/* Messages */}
      <KeyboardAwareScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={80}
      >
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {loading && <TypingIndicator />}

        {errorText && (
          <View className="px-4 pb-2">
            <View className="rounded-2xl border border-[#F1D2D2] bg-[#FFF4F4] px-4 py-3">
              <Text className="text-sm text-[#9F1239]">{errorText}</Text>
            </View>
          </View>
        )}

        {showSuggested && contextLoaded && (
          <View className="px-2 mt-2 mb-2">
            <Text className="text-xs text-[#94A3B8] mb-2 text-center">
              Suggested questions
            </Text>
            <View className="flex-row flex-wrap gap-2 justify-center">
              {SUGGESTED.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => send(s)}
                  className="px-3 py-2 rounded-full bg-white border border-[#E2E0DA]"
                  style={{
                    shadowColor: "#0F172A",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.04,
                    shadowRadius: 3,
                    elevation: 1,
                  }}
                >
                  <Text className="text-xs text-[#475569] font-medium">
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </KeyboardAwareScrollView>

      {/* Input bar */}
      <View
        className="bg-background border-t border-[#F1EFE9] px-4 py-3"
        style={{ paddingBottom: insets.bottom + 8 }}
      >
        <View className="flex-row items-center bg-[#F8F7F4] border border-[#E2E0DA] rounded-full px-4 h-12">
          <TouchableOpacity className="mr-2">
            <Ionicons name="add-circle-outline" size={22} color="#94A3B8" />
          </TouchableOpacity>

          <TextInput
            className="flex-1 text-sm text-[#0F172A]"
            placeholder="Ask about symptoms or nutrition..."
            placeholderTextColor="#94A3B8"
            value={input}
            onChangeText={setInput}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={() => send()}
          />

          <TouchableOpacity
            onPress={() => send()}
            disabled={!input.trim() || loading}
            className={`w-8 h-8 rounded-full items-center justify-center ml-2 ${
              input.trim() && !loading ? "bg-[#6B8F71]" : "bg-[#E2E0DA]"
            }`}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="arrow-up" size={16} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}