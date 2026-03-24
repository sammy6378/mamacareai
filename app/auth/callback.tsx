import { useEffect } from "react";
import { router } from "expo-router";
import { supabase } from "@/config/superbase";

export default function AuthCallback() {
  useEffect(() => {
    const handle = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        router.replace("/(protected)/(tabs)/home");
      } else {
        router.replace("/auth/Signin");
      }
    };

    handle();
  }, []);

  return null;
}
