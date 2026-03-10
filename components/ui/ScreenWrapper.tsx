import { View } from "react-native";

export default function ScreenWrapper({ children }: any) {
  return <View className="flex-1 bg-background px-6">{children}</View>;
}
