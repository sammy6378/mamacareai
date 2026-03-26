import { ProfileRow } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";
import { MamaCareAgent } from "@/lib/ai/knowledge-loader.";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Types

type Role = "ai" | "user";

interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
}

// ── Helpers
const formatAIText = (text: string) =>
  text
    .replace(/•/g, "-")
    .replace(/(#+\s.*)/g, "$1\n")
    .replace(/\n{2,}/g, "\n\n")
    .trim();

// ── Subcomponents

// The safety content
function SafetyContent() {
  return (
    <View>
      <View className="w-12 h-12 rounded-full bg-[#E8EFE9] items-center justify-center mb-4">
        <Ionicons name="shield-checkmark-outline" size={24} color="#6B8F71" />
      </View>
      <Text className="text-lg font-bold text-[#0F172A] mb-2">
        Safety Notice
      </Text>
      <Text className="text-sm text-[#475569] leading-6 mb-3">
        MamaCare AI provides general health information for educational purposes
        only. It is{" "}
        <Text className="font-semibold text-[#0F172A]">not a substitute</Text>{" "}
        for professional medical advice, diagnosis, or treatment.
      </Text>
      <Text className="text-sm text-[#475569] leading-6 mb-3">
        Always consult a qualified healthcare provider for any questions you may
        have regarding your pregnancy or medical condition.
      </Text>
    </View>
  );
}

// Bottom-sheet modal that shows SafetyContent
function SafetyModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      {/* Dimmed backdrop — tap outside to close */}
      <Pressable
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
        onPress={onClose}
      >
        {/* Sheet panel — stop propagation so taps inside don't close */}
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: insets.bottom + 24,
          }}
        >
          {/* Drag handle */}
          <View className="w-10 h-1 rounded-full bg-[#E2E0DA] self-center mb-6" />

          <ScrollView showsVerticalScrollIndicator={false}>
            <SafetyContent />
          </ScrollView>

          <TouchableOpacity
            onPress={onClose}
            className="mt-6 rounded-2xl py-4 items-center"
            style={{ backgroundColor: "#6B8F71" }}
          >
            <Text className="text-white font-semibold text-sm">
              Got it, thanks
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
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

const ErrorBanner = ({
  error,
  onDismiss,
}: {
  error: string;
  onDismiss: () => void;
}) => (
  <View className="px-4 pb-2">
    <View className="rounded-2xl border border-[#F1D2D2] bg-[#FFF4F4] px-4 py-3 flex-row items-start">
      <Ionicons
        name="alert-circle-outline"
        size={16}
        color="#9F1239"
        style={{ marginRight: 8, marginTop: 1 }}
      />
      <Text className="text-sm text-[#9F1239] flex-1">{error}</Text>
      <TouchableOpacity
        onPress={onDismiss}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="close" size={16} color="#9F1239" />
      </TouchableOpacity>
    </View>
  </View>
);

const SuggestedPrompts = ({ onSend }: { onSend: (text: string) => void }) => (
  <View className="px-2 mt-2 mb-2">
    <Text className="text-xs text-[#94A3B8] mb-2 text-center">
      Suggested questions
    </Text>
    <View className="flex-row flex-wrap gap-2 justify-center">
      {SUGGESTED.map((s) => (
        <TouchableOpacity
          key={s}
          onPress={() => onSend(s)}
          className="px-3 py-2 rounded-full bg-white border border-[#E2E0DA]"
          style={{
            shadowColor: "#0F172A",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.04,
            shadowRadius: 3,
            elevation: 1,
          }}
        >
          <Text className="text-xs text-[#475569] font-medium">{s}</Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

// ── Suggested prompts

const SUGGESTED = [
  "What foods should I avoid?",
  "Is mild cramping normal?",
  "Tips for better sleep?",
  "Safe exercises for week 22?",
];

// ── Screen

export default function Chat() {
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);

  const [contextLoaded, setContextLoaded] = useState(false);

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
  const [showModal, setShowModal] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [inputHeight, setInputHeight] = useState(40);
  const [userProfile, setUserProfile] = useState<ProfileRow | null>(null);

  // 2. Fetch it on mount
  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) setUserProfile(data);
    }
    loadProfile();
  }, []);

  const agentRef = useRef(new MamaCareAgent());

  useEffect(() => {
    const agent = agentRef.current;
    agent.initialize();
  }, []);

  // ── Auto-scroll when messages or loading state changes ────────────────────
  useEffect(() => {
    const id = setTimeout(
      () => flatListRef.current?.scrollToEnd({ animated: true }),
      100,
    );
    return () => clearTimeout(id);
  }, [messages, loading]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    setInput("");
    setLoading(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      if (!userProfile) {
        setErrorText("Profile not loaded yet. Please try again.");
        setLoading(false);
        return;
      }
      // Use the agent instead of calling Groq directly
      const reply = await agentRef.current.generateResponse({
        profile: userProfile,
        query: content,
        symptoms: [],
      });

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
      setErrorText("Failed to get response");
      console.error("Error in send function:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      {/* Safety bottom-sheet modal — opened by the ℹ️ header button */}
      <SafetyModal visible={showModal} onClose={() => setShowModal(false)} />

      {/* Header */}
      <View
        className="flex-row items-center justify-between px-4 bg-background"
        style={{ paddingTop: insets.top + 12, paddingBottom: 12 }}
      >
        <Text className="text-base font-bold text-[#0F172A]">
          Ask MamaCare AI
        </Text>
        <TouchableOpacity onPress={() => setShowModal(true)}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color="#0F172A"
          />
        </TouchableOpacity>
      </View>

      {/* Messages + overlays + input */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {/* Message list */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
        />

        {/* Typing indicator while waiting for AI reply */}
        {loading && <TypingIndicator />}

        {/* Error banner — dismissable */}
        {errorText && (
          <ErrorBanner error={errorText} onDismiss={() => setErrorText(null)} />
        )}

        {/* Suggested prompts */}
        {contextLoaded && showSuggested && !loading && (
          <SuggestedPrompts onSend={send} />
        )}

        {/* Input bar */}
        <View
          className="bg-background border-t border-[#F1EFE9] px-4 py-3"
          style={{ paddingBottom: insets.bottom + 8 }}
        >
          <View className="flex-row items-end bg-[#F8F7F4] border border-[#E2E0DA] rounded-2xl px-4 py-2">
            <TextInput
              style={{
                flex: 1,
                fontSize: 16,
                color: "#0F172A",
                minHeight: 40,
                maxHeight: 120,
                height: inputHeight,
              }}
              placeholder="Ask about symptoms or nutrition..."
              placeholderTextColor="#94A3B8"
              value={input}
              onChangeText={setInput}
              multiline
              textAlignVertical="top"
              onContentSizeChange={(e) =>
                setInputHeight(
                  Math.min(120, Math.max(40, e.nativeEvent.contentSize.height)),
                )
              }
            />

            <TouchableOpacity
              onPress={() => send()}
              disabled={!input.trim() || loading}
              className={`w-9 h-9 rounded-full items-center justify-center ml-2 ${
                input.trim() && !loading ? "bg-[#6B8F71]" : "bg-[#E2E0DA]"
              }`}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="arrow-up" size={18} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
