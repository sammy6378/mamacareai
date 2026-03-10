import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ScreenWrapper from "@/components/ui/ScreenWrapper";


const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ScreenWrapper>
      <Stack screenOptions={{ headerShown: false }} />
      </ScreenWrapper>
    </QueryClientProvider>
  );
}
