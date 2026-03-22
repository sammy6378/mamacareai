-- Fix RLS policies to allow unauthenticated users to create profiles during signup
-- This handles the case where email confirmation is required and no session exists yet

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own health background" ON public.health_background;

-- Add signup policy for profiles: Allow INSERT for any user ID (will be validated by FK constraint)
-- This enables users to create profiles during signup even before email confirmation
CREATE POLICY "Allow signup profile creation"
    ON public.profiles FOR INSERT
    WITH CHECK (TRUE);

-- Allow authenticated users to still update their own profiles (existing permission)
-- This policy already exists but we reference it for clarity
-- CREATE POLICY "Users can update own profile"
--     ON public.profiles FOR UPDATE
--     USING (auth.uid() = id);

-- Add signup policy for health_background: Allow INSERT for any user ID
CREATE POLICY "Allow signup health background creation"
    ON public.health_background FOR INSERT
    WITH CHECK (TRUE);

-- Allow authenticated users to still update their own health background (existing permission)
-- CREATE POLICY "Users can update own health background"
--     ON public.health_background FOR UPDATE
--     USING (auth.uid() = id);

-- Note: SELECT and UPDATE policies remain restrictive (auth.uid() = id)
-- This means:
-- - Users can create profiles/health_background during signup without auth
-- - Users can only view/update their own data once authenticated
-- - Foreign key constraint ensures id references valid auth.users(id)
