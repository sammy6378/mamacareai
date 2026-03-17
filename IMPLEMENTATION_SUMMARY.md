# Profile & Health Background Setup Implementation

## Summary

Successfully implemented Zustand state management for user profile and health background data with proper user ID linking to authentication.

## Files Created/Modified

### 1. **store/onboarding.ts** (Created)

- Zustand store managing all 4 onboarding steps
- Stores: profile, pregnancy_journey, dietary_preferences, health_conditions
- Methods: setters, updaters, getHealthBackground, reset
- Includes localStorage persistence

### 2. **services/profileService.ts** (Created)

- `createProfile(userId, userData)` - Creates profile entry linked to auth user
- `updateProfile(userId, profileData)` - Updates profile with user ID
- `saveHealthBackground(userId, healthBackground)` - Saves all health data with user ID
- `updateHealthBackground(userId, healthBackground)` - Updates health data
- `getHealthBackground(userId)` - Retrieves health background
- `getProfile(userId)` - Retrieves profile

### 3. **services/authService.ts** (Modified)

- Updated `signUp()` to call `createProfile()` immediately after auth signup
- Profile is created automatically with user's email and full name
- Links profile to auth user ID

### 4. **app/auth/Signup.tsx** (Modified)

- Integrated `signUp` from authService
- Initializes Zustand store with user data after successful signup
- Added full name field
- Added error handling and loading state

### 5. **app/(protected)/profile/Profiledata.tsx** (Modified)

- Uses `useAuth()` to get user ID
- Uses `useOnboardingStore()` to manage form state
- Updates Supabase profile on next button
- Persists data to Zustand store

### 6. **app/(protected)/profile/pregnancyJourney.tsx** (Modified)

- Uses `useOnboardingStore()` for form state
- Updates Zustand store on continue
- Added loading state and error handling

### 7. **app/(protected)/profile/Dietarypreferences.tsx** (Modified)

- Uses `useOnboardingStore()` for form state
- Updates Zustand store on continue
- Added loading state and error handling

### 8. **app/(protected)/profile/Healthconditions.tsx** (Modified)

- Uses `useAuth()` to get user ID
- Uses `useOnboardingStore()` for form state
- Calls `saveHealthBackground(userId, ...)` on finish
- Saves pregnancy_journey, dietary_preferences, and health_conditions
- Shows success screen after successful save

## Data Flow

```
User Signs Up
    ↓
createProfile(userId, email, fullName) → profiles table
    ↓
Initialize Zustand store with user data
    ↓
User fills Profile Data
    ↓
updateProfile(userId, profileData) → profiles table
Zustand store updated
    ↓
User fills Pregnancy Journey
    ↓
Zustand store updated
    ↓
User fills Dietary Preferences
    ↓
Zustand store updated
    ↓
User fills Health Conditions
    ↓
saveHealthBackground(userId, allData) → health_background table
    ↓
Show Success Screen
```

## User ID Linking

All data is linked to the authenticated user's ID:

- **profiles table**: `id = auth.user.id`
- **health_background table**: `id = auth.user.id` (foreign key to profiles)

## Database Requirements

Ensure your Supabase tables have:

- `profiles` table with `id` column (matches auth.user.id)
- `health_background` table with `id` column (references profiles.id)

Both tables should have JSON columns for:

- `pregnancy_journey` (pregnancy_journey object)
- `dietary_preferences` (dietary_preferences object)
- `health_conditions` (health_conditions object)
