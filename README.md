# MamaCare AI

MamaCare AI is a cross-platform pregnancy and maternal wellness app built with Expo and React Native. It combines personalized pregnancy profiles, symptom tracking, nutrition guidance, daily tips, health insights, and an AI chat assistant that uses the user's pregnancy stage and profile context.

> MamaCare AI provides general educational information only and is not a substitute for professional medical advice, diagnosis, or treatment.

## Features

- User authentication and onboarding
- Pregnancy profiles with due date, trimester, stage, and health details
- Symptom and mood tracking
- Daily maternal wellness tips
- Personalized meal planning and nutrition guidance
- Pregnancy progress and health analytics
- AI chat powered by Groq
- Pregnancy knowledge base for stages, conditions, nutrition, and emergency warning signs
- Supabase-backed profiles, authentication, and row-level security
- Android, iOS, and web support through Expo

## Technology

- Expo SDK 54 and Expo Router
- React 19 and React Native 0.81
- TypeScript
- NativeWind and Tailwind CSS
- Supabase Auth and Supabase Database
- TanStack Query
- Zustand
- React Hook Form and Zod
- Groq API
- Expo Application Services (EAS)

## Project Structure

```text
app/                 Expo Router screens and layouts
components/          Shared UI components and types
config/              Supabase client configuration
context/             Authentication and app context
hooks/               Reusable React hooks
lib/ai/             Groq integration and AI agent logic
lib/knowledge/       Pregnancy knowledge content
services/            Supabase data and feature services
store/               Zustand state
supabase/migrations/ Database migrations
schemas/             Profile database schema
assets/              Images and app icons
```

## Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project
- A Groq API key
- Expo Go or an Android/iOS development environment

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

3. Configure `.env`:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   EXPO_PUBLIC_GROQ_API_KEY=your_groq_api_key
   EXPO_PUBLIC_GROQ_MODEL=llama-3.3-70b-versatile
   ```

4. Apply the Supabase SQL in `schemas/profile.sql` and any migrations in `supabase/migrations/`.

5. Start the app:

   ```bash
   npm start
   ```

   Expo CLI will provide options for Expo Go, Android, iOS, and web.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo development server |
| `npx expo start --android` | Start Expo and open Android |
| `npx expo start --ios` | Start Expo and open iOS |
| `npx expo start --web` | Start the web app |
| `npm run lint` | Run Expo ESLint checks |
| `npm run reset-project` | Move template/example files aside and create a blank app directory |

## Environment and Security

The app uses Expo public environment variables. Variables prefixed with `EXPO_PUBLIC_` are bundled into the client and are not secrets.

- Use the Supabase **anon/publishable** key in the mobile client.
- Groq API calls are made directly from the client in the current implementation, so `EXPO_PUBLIC_GROQ_API_KEY` will be visible in the app bundle. For production, route AI requests through a secured server or serverless function.
- Supabase row-level security in the schema limits access to a user's own profile and symptom logs.

## Database

The Supabase schema includes:

- Profiles and pregnancy journey details
- Dietary preferences and health conditions
- Symptom logs
- User-specific row-level security policies
- Automatic profile creation on signup
- Updated-at triggers and indexes

## Medical Safety

MamaCare AI should provide supportive, educational guidance rather than diagnosis or treatment. The AI assistant is configured to recommend urgent medical care for emergency warning signs and to direct medical questions to qualified healthcare providers.
