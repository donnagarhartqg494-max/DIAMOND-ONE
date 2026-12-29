# DIAMOND ONE

Your personal digital ecosystem for iOS and Android.

## Current features

- Dark black + neon cyan mobile interface
- Home dashboard and module navigation
- DIAMOND ID registration and sign-in UI
- Email + password authentication through Supabase Auth
- Unique username and cloud profile
- Persistent sign-in session on the device
- Profile view and sign-out
- Row Level Security policies for profile data

## Connect the real backend (Supabase)

The app is prepared for Supabase, but it does not include a shared backend project or API keys. Create your own Supabase project to activate cloud accounts.

1. Create a project at https://supabase.com/dashboard. The free tier is enough to start, subject to its usage limits.
2. Open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
3. Open **Project Settings → API**. Copy the Project URL and the public anon/publishable key.
4. Add these environment variables to the app build environment:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
5. For local testing, copy `.env.example` to `.env` and replace the example values. Do not commit `.env`.
6. Restart Expo after setting the environment variables.

Email confirmation may be enabled in Supabase Auth. If enabled, a new user must confirm their email before signing in.

## GitHub Actions

The workflow checks TypeScript and exports Android/iOS JavaScript bundles. It does not create signed store binaries. Store builds require signing credentials and a separate native build workflow.

## Security notes

- The mobile app uses only the Supabase public anon/publishable key.
- Never put a Supabase `service_role` key in the app, GitHub repository, or public build variables.
- Profile rows are protected by Row Level Security. Only the account owner can update their own profile.
