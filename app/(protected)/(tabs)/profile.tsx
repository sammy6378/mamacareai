import { authService } from "@/services/authService";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Types 

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface SettingsItem {
  icon: IconName;
  label: string;
  route?: string;
  onPress?: () => void;
}

interface SettingsSection {
  title: string;
  items: SettingsItem[];
}

// ── Subcomponents 

function SettingsRow({ item }: { item: SettingsItem }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={
        item.onPress ?? (() => item.route && router.push(item.route as any))
      }
      className="flex-row items-center px-4 py-4"
    >
      {/* Icon */}
      <View className="w-9 h-9 rounded-full bg-[#EDF4EE] items-center justify-center mr-4">
        <Ionicons name={item.icon} size={18} color="#6B8F71" />
      </View>

      {/* Label */}
      <Text className="flex-1 text-sm font-medium text-[#1E293B]">
        {item.label}
      </Text>

      {/* Chevron */}
      <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
    </TouchableOpacity>
  );
}

function SectionCard({ section }: { section: SettingsSection }) {
  return (
    <View className="mb-5">
      <Text className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] px-1 mb-2">
        {section.title}
      </Text>
      <View
        className="bg-white rounded-2xl overflow-hidden"
        style={{
          shadowColor: "#0F172A",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        {section.items.map((item, i) => (
          <View key={item.label}>
            <SettingsRow item={item} />
            {i < section.items.length - 1 && (
              <View className="h-px bg-[#F3F1EC] ml-16" />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

// ── Screen 

export default function Profile() {
  const insets = useSafeAreaInsets();

  // Replace with useAuth() / context
  const user = {
    full_name: "Elena Thompson",
    pregnancy_week: 24,
    due_date: "Feb 2024",
    member_since: "October 2023",
    avatar: null as string | null, // set to image URI if available
  };

  const SECTIONS: SettingsSection[] = [
    {
      title: "Account Settings",
      items: [
        {
          icon: "person-outline",
          label: "Edit Personal Info",
          route: "/(protected)/Editinfo",
        },
        {
          icon: "happy-outline",
          label: "Pregnancy Details",
          route: "/(protected)/Pregnancydetails",
        },
        {
          icon: "medkit-outline",
          label: "Health Conditions",
          route: "/(protected)/Healthconditions",
        },
      ],
    },
    {
      title: "Preferences & Info",
      items: [
        {
          icon: "notifications-outline",
          label: "Notification Settings",
          route: "/settings/notifications",
        },
        {
          icon: "information-circle-outline",
          label: "About MamaCare AI",
          route: "MamaCareAI",
        },
        {
          icon: "help-circle-outline",
          label: "How It Works",
          route: "HowItWorks",
        },
      ],
    },
  ];

  function handleLogout() {
    Alert.alert("Log Out", "Are you sure you want to log out of MamaCare AI?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await authService.signOut();
          router.replace("/auth/Signin");
        },
      },
    ]);
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View
        className="flex-row items-center justify-between px-2 bg-background"
        style={{ paddingTop: insets.top + 12, paddingBottom: 12 }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>

        <Text className="text-base font-bold text-[#0F172A]">
          Profile & Settings
        </Text>

        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Avatar + user info ── */}
        <View className="items-center py-6 px-6">
          {/* Avatar */}
          <View className="relative mb-4">
            <View
              className="w-24 h-24 rounded-full overflow-hidden bg-[#D4C5B5]"
              style={{
                shadowColor: "#0F172A",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.12,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              {user.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-full items-center justify-center bg-[#C9B99A]">
                  <Ionicons name="person" size={40} color="#fff" />
                </View>
              )}
            </View>

            {/* Edit badge */}
            <TouchableOpacity className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#6B8F71] items-center justify-center border-2 border-[#F3F1EC]">
              <Ionicons name="pencil" size={12} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Name */}
          <Text className="text-2xl font-bold text-[#0F172A] mb-1">
            {user.full_name}
          </Text>

          {/* Member since */}
          <Text className="text-xs text-[#94A3B8]">
            Member since {user.member_since}
          </Text>
        </View>

        {/* ── Settings sections ── */}
        <View className="px-5">
          {SECTIONS.map((section) => (
            <SectionCard key={section.title} section={section} />
          ))}

          {/* Logout */}
          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.8}
            className="bg-white rounded-2xl py-4 flex-row items-center justify-center mb-6"
            style={{
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Ionicons name="log-out-outline" size={18} color="#6B8F71" />
            <Text className="text-base font-semibold text-[#6B8F71] ml-2">
              Logout
            </Text>
          </TouchableOpacity>

          {/* Version */}
          <Text className="text-center text-xs text-[#94A3B8]">
            MamaCare AI Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
