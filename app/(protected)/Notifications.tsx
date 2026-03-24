import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Notification = {
  id: string;
  type: "reminder" | "tip" | "alert" | "milestone";
  title: string;
  body: string;
  time: string;
  read: boolean;
};

// Placeholder data
const MOCK_NOTIFICATIONS: Notification[] = [
  // Uncomment to test with data:
  // {
  //   id: "1",
  //   type: "reminder",
  //   title: "Log today's symptoms",
  //   body: "You haven't logged your symptoms yet today. Tap to add an entry.",
  //   time: "2 min ago",
  //   read: false,
  // },
];

const TYPE_CONFIG: Record<
  Notification["type"],
  { icon: string; bg: string; color: string }
> = {
  reminder: { icon: "alarm-outline", bg: "#EEF4EF", color: "#6B8F71" },
  tip: { icon: "leaf-outline", bg: "#FFF7ED", color: "#C2762A" },
  alert: { icon: "warning-outline", bg: "#FFF1F2", color: "#E11D48" },
  milestone: { icon: "star-outline", bg: "#F0F4FF", color: "#4F6BCD" },
};

function NotificationItem({ item }: { item: Notification }) {
  const cfg = TYPE_CONFIG[item.type];
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      className="flex-row items-start px-5 py-4 border-b border-[#F1EFE9]"
      style={{ backgroundColor: item.read ? "transparent" : "#FAFDF9" }}
    >
      {/* Icon badge */}
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3 mt-0.5"
        style={{ backgroundColor: cfg.bg }}
      >
        <Ionicons name={cfg.icon as any} size={20} color={cfg.color} />
      </View>

      {/* Content */}
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-0.5">
          <Text
            className="text-sm font-semibold text-[#0F172A] flex-1 mr-2"
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text className="text-xs text-[#94A3B8]">{item.time}</Text>
        </View>
        <Text className="text-sm text-[#475569] leading-5" numberOfLines={2}>
          {item.body}
        </Text>
      </View>

      {/* Unread dot */}
      {!item.read && (
        <View className="w-2 h-2 rounded-full bg-[#6B8F71] mt-2 ml-2" />
      )}
    </TouchableOpacity>
  );
}

function EmptyState() {
  return (
    <View className="flex-1 items-center justify-center px-8 pb-20">
      {/* Illustration */}
      <View className="w-24 h-24 rounded-full bg-[#EEF4EF] items-center justify-center mb-6">
        <Ionicons name="notifications-off-outline" size={40} color="#6B8F71" />
      </View>

      <Text className="text-xl font-bold text-[#0F172A] text-center mb-2">
        No notifications yet
      </Text>
      <Text className="text-sm text-[#475569] text-center leading-6">
        We&apos;ll let you know when there&apos;s something important —
        reminders, health tips, and milestone alerts will show up here.
      </Text>
    </View>
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#F1EFE9]">
        <View>
          {/* back arrow */}
          <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
            <Ionicons name="arrow-back" size={24} color="#0F172A" />
          </TouchableOpacity>

          <Text className="text-xl font-bold text-[#0F172A]">
            Notifications
          </Text>
          {unreadCount > 0 && (
            <Text className="text-xs text-[#6B8F71] mt-0.5">
              {unreadCount} unread
            </Text>
          )}
        </View>

        {MOCK_NOTIFICATIONS.length > 0 && (
          <TouchableOpacity>
            <Text className="text-sm text-[#6B8F71] font-medium">
              Mark all read
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List or empty state */}
      {MOCK_NOTIFICATIONS.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={MOCK_NOTIFICATIONS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <NotificationItem item={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        />
      )}
    </View>
  );
}
