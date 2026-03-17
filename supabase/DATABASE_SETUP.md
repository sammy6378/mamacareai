# Database Setup Instructions

## What's Wrong

Your app is trying to create user profiles and save health data, but the `profiles` and `health_background` tables don't exist in your Supabase database yet.

## How to Fix

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **SQL Editor** (in the left sidebar)
4. Click **New Query**
5. Copy and paste the entire content from `supabase/migrations/01_create_profiles_and_health_tables.sql`
6. Click **Run** (or press Ctrl+Enter)

The SQL will:

- ✅ Create the `profiles` table with all user data fields
- ✅ Create the `health_background` table for pregnancy, diet, and health info
- ✅ Set up Row Level Security (RLS) so users can only access their own data
- ✅ Create indexes for better performance

### Option 2: Using Supabase CLI (If installed)

```bash
supabase db push
```

## After Running the SQL

Your app will now:

1. ✅ Allow users to sign up without errors
2. ✅ Save profile data after signup
3. ✅ Save health background data after onboarding
4. ✅ Send verification emails when signup is complete

## What Changed in Your Code

The app is now more resilient:

- If tables don't exist, it logs a warning but doesn't crash
- Users can still sign up and use the app
- Once you create the tables, data will be saved automatically

**Next step:** Run the SQL query and restart your dev server!
