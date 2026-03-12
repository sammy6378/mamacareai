import { Tabs } from "expo-router";
import { View, Text, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// ── Tab icon + label 

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

function TabIcon({
  name,
  focused,
  label,
}: {
  name: IoniconsName;
  focused: boolean;
  label: string;
}) {
  return (
    <View className="items-center justify-center pt-1" style={{ width: "100%" }}>
      {/* Active indicator pill behind icon */}
      {focused && (
        <View
          className="absolute -top-1 w-10 h-10 rounded-full bg-[#E8EFE9]"
          style={{ zIndex: 0 }}
        />
      )}

      <Ionicons
        name={focused ? name : (`${name}-outline` as IoniconsName)}
        size={22}
        color={focused ? "#6B8F71" : "#94A3B8"}
        style={{ zIndex: 1 }}
      />
      <Text
        className={`text-[10px] mt-0.5 font-medium ${
          focused ? "text-[#6B8F71]" : "text-[#94A3B8]"
        }`}
      >
        {label}
      </Text>
    </View>
  );
}

// ── Layout

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#F1EFE9",
          height: Platform.OS === "ios" ? 84 : 64,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          paddingTop: 8,
          // Soft shadow
          shadowColor: "#0F172A",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 12,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="home" focused={focused} label="Home" />
          ),
        }}
      />

      <Tabs.Screen
        name="log"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="journal" focused={focused} label="Log" />
          ),
        }}
      />

      {/* Centre FAB-style chat button */}
      <Tabs.Screen
        name="chat"
        options={{
          tabBarIcon: ({ focused }) => (
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 52,
                height: 52,
                marginBottom: Platform.OS === "ios" ? 12 : 4,
                backgroundColor: "#6B8F71",
                shadowColor: "#6B8F71",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 10,
                elevation: 8,
              }}
            >
              <Ionicons
                name={focused ? "sparkles" : "sparkles-outline"}
                size={22}
                color="#fff"
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="person" focused={focused} label="Profile" />
          ),
        }}
      />
    </Tabs>
  );
}