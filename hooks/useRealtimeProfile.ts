import { ProfileRow } from "@/components/types/all_types";
import { useAuth } from "@/context/authContext";
import { getProfile, subscribeToProfile } from "@/services/profileService";
import { useEffect, useState } from "react";

interface UseRealtimeProfileReturn {
  profile: ProfileRow | null;
  loading: boolean;
  error: string | null;
}

/**
 * Hook to fetch and listen for real-time profile updates.
 * Automatically sets up subscription on mount and cleans up on unmount.
 * Fetches initial profile data, then subscribes to live updates.
 */
export function useRealtimeProfile(): UseRealtimeProfileReturn {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let unsubscribe: (() => void) | null = null;

    const initializeProfile = async () => {
      try {
        // 1. Fetch initial profile data
        const { data, error: fetchError } = await getProfile(user.id);

        if (fetchError) {
          setError(fetchError);
          setLoading(false);
          return;
        }

        if (data) {
          setProfile(data);
        }

        // 2. Subscribe to real-time updates
        unsubscribe = subscribeToProfile(
          user.id,
          (updatedProfile) => {
            setProfile(updatedProfile);
            setError(null); // Clear error on successful update
          },
          (subscriptionError) => {
            setError(subscriptionError);
          },
        );

        setLoading(false);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        setLoading(false);
      }
    };

    initializeProfile();

    // Cleanup subscription on unmount or user change
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [user?.id]);

  return { profile, loading, error };
}
