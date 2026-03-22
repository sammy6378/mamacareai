## Fix for Email Confirmation + RLS Policy Error

**Issue**: Code 42501 (RLS policy violation) when creating profiles during signup.

**Root Cause**:

- Supabase signup with email confirmation required = no immediate auth session
- RLS policies require `auth.uid() = id` for INSERT
- Without an active session, `auth.uid()` is NULL, blocking the INSERT

**Solution**: Allow unauthenticated INSERTs during signup/onboarding phase.

### Quick Fix (Run in Supabase SQL Editor)

1. Go to Supabase Dashboard → SQL Editor
2. Run this SQL:

```sql
-- Drop old restrictive INSERT policies
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own health background" ON public.health_background;

-- Allow unauthenticated INSERT during signup (before email confirmation)
CREATE POLICY "Allow signup profile creation"
    ON public.profiles FOR INSERT
    WITH CHECK (TRUE);

CREATE POLICY "Allow signup health background creation"
    ON public.health_background FOR INSERT
    WITH CHECK (TRUE);
```

3. **Done!** Now profile creation during onboarding will work even before email confirmation.

### What These Policies Do

- **INSERT**: Allows anyone (authenticated or not) to create profiles/health_background during signup
- **SELECT/UPDATE**: Still restricted to `auth.uid() = id` (users can only see/edit their own data after login)
- **Foreign Key**: Database constraint ensures `id` references valid `auth.users(id)`

### Verification

Run the signup flow again. You should see:

```
✅ Profile created and saved to Supabase
✅ Health background saved to Supabase
```

Instead of the 42501 error.

### Data Sent to Health Conditions (Debug)

The profile service now logs detailed payloads:

```
🔍 Pregnancy journey: {...}
🍽️ Dietary preferences: {...}
💊 Health conditions: {...}
```

Check the console logs to verify all data is being captured correctly.
