# Scavenge Circuit

An Expo + React Native app that matches rescued e-waste with practical DIY
projects.

## Stack

- Expo SDK 58 / React Native 0.88 / TypeScript
- NativeWind 4 (Tailwind CSS 3)
- Supabase JS
- React Native Reanimated 4
- React Native Safe Area Context
- Expo Vector Icons

## Getting started

```bash
npm install
cp .env.example .env.local
npm run start
```

Add your Supabase project URL and anon key to `.env.local` to enable the
client in `src/lib/supabase.ts`.

Add an `EXPO_PUBLIC_OPENROUTER_API_KEY` from
[openrouter.ai/keys](https://openrouter.ai/keys) to enable camera-based
hardware identification in `src/services/visionScanner.ts`.

## Scripts

```bash
npm run start      # start the Expo dev server
npm run android    # open on Android
npm run ios        # open on iOS
npm run web        # open in the browser
npm run typecheck  # run TypeScript checks
```

## Structure

```text
App.tsx              # root component and global CSS import
src/components/      # reusable UI components
src/screens/         # screen-level components
src/lib/             # service clients and helpers
src/types/           # shared TypeScript types
global.css           # Tailwind entry point
tailwind.config.js   # NativeWind/Tailwind configuration
```
