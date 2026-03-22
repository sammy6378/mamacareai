// import { Stack, useRouter, useSegments } from "expo-router";
// import { useEffect } from "react";
// import { ActivityIndicator, View } from "react-native";
// import { useAuth } from "@/context/authContext";

// export default function ProtectedLayout() {
//   const { user, loading } = useAuth();
//   const router = useRouter();
//   const segments = useSegments();

//   useEffect(() => {
//     if (loading) return;

//     if (!user) {
//       console.log("🚫 Not authenticated, redirecting...");
//       router.replace("/auth/Signin");
//     }
//   }, [user, loading]);

//   // ⏳ Prevent flicker while checking auth
//   if (loading) {
//     return (
//       <View className="flex-1 items-center justify-center">
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   // 🚫 Block rendering if no user
//   if (!user) {
//     return null;
//   }

//   // ✅ User is authenticated
//   return <Stack />;
// }