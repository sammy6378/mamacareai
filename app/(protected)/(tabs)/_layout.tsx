import { Tabs } from "expo-router";
import { View, Text, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const TAB_HEIGHT = Platform.OS === "ios" ? 84 : 64;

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
    <View style={{ alignItems: "center", justifyContent: "center", width: 60 }}>
      {/* Active pill behind icon */}
      <View
        style={{
          width: 44,
          height: 28,
          borderRadius: 14,
          backgroundColor: focused ? "#EEF4EF" : "transparent",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 3,
        }}
      >
        <Ionicons
          name={focused ? name : (`${name}-outline` as IoniconsName)}
          size={20}
          color={focused ? "#6B8F71" : "#94A3B8"}
        />
      </View>

      <Text
        numberOfLines={1}
        style={{
          fontSize: 10,
          fontWeight: focused ? "600" : "400",
          color: focused ? "#6B8F71" : "#94A3B8",
          letterSpacing: 0.3,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#F1EFE9",
          height: TAB_HEIGHT,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          paddingTop: 8,
          paddingHorizontal: 4,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
          elevation: 10,
        },
        tabBarItemStyle: {
          paddingHorizontal: 0,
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

      <Tabs.Screen
        name="chat"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="chatbubbles" focused={focused} label="Chat" />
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
