import ScreenWrapper from "@/components/ui/ScreenWrapper";
import { AuthProvider } from "@/context/authContent";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ScreenWrapper>
          <Stack screenOptions={{ headerShown: false }} />
        </ScreenWrapper>
      </AuthProvider>
    </QueryClientProvider>
  );
}
