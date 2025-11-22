# JOLS APP - QUICK START GUIDE

## Fresh Setup (Starting from Scratch)

This guide will help you set up the Jols app from scratch with a new Supabase project.

---

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI installed globally (`npm install -g expo-cli`)
- Supabase account (https://supabase.com)
- Xcode (for iOS) or Android Studio (for Android)

---

## Step 1: Create New Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in:
   - **Name:** jols-app (or your choice)
   - **Database Password:** Create a strong password
   - **Region:** Select region closest to users
4. Click "Create new project" and wait for it to initialize (~3 minutes)

---

## Step 2: Get Supabase Credentials

1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (starts with https://...)
   - **Anon Key** (public key)
   - **Service Role Key** (secret - never share)

---

## Step 3: Configure Environment Variables

1. In project root, create `.env.local`:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_project_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

**Note:** Service Role Key is only needed for server-side Edge Functions (not in client code)

---

## Step 4: Deploy Database Schema

### Option A: Using Supabase Dashboard (Recommended)

1. Go to Supabase Dashboard → **SQL Editor**
2. Click "New query"
3. Copy the entire contents of `supabase/migrations/20251122_001_initial_schema.sql`
4. Paste into the SQL editor
5. Click "Run"
6. Verify all tables are created in **Table Editor**

### Option B: Using Supabase CLI

```bash
# Install CLI (if not already installed)
npm install -g supabase

# Link to your project
cd jols-app
npx supabase link --project-ref your_project_ref

# Push migrations
npx supabase db push
```

---

## Step 5: Configure Supabase Settings

### Enable Email Sign-Up

1. Go to **Authentication** → **Providers**
2. Ensure "Email" is enabled
3. Go to **Settings** → **Email Templates**
4. Confirm email templates are configured (auto-configured by Supabase)

### Set Up Storage Buckets

1. Go to **Storage**
2. Click "Create a new bucket"
3. Create two buckets:
   - `profile-pics` (public)
   - `event-photos` (public)

For each bucket:
- Click the bucket
- Go to "Policies"
- Click "New Policy"
- Select "Create policy from scratch"
- Configure for authenticated users to upload/read

---

## Step 6: Install Dependencies

```bash
cd jols-app
npm install
# or
yarn install
```

---

## Step 7: Run the App

### iOS (Requires macOS)

```bash
npm start
# Then press 'i' to open in iOS Simulator
```

### Android

```bash
npm start
# Then press 'a' to open in Android Emulator
```

### Web (Development)

```bash
npm start
# Then press 'w' to open in web browser
```

---

## Step 8: Test the App

### Sign Up Flow

1. Open app
2. Click "Sign Up"
3. Enter email and password
4. You should receive a confirmation email (check spam folder)
5. Confirm email
6. Return to app and sign in

### Onboarding Flow

1. After sign in, complete onboarding:
   - Upload profile picture
   - Add bio
   - Allow location access
   - Select interests (3+)
   - Verify age (18+)
2. Click "Complete Setup"
3. Should navigate to Home screen

---

## Troubleshooting

### "Invalid API Key" Error
- Check `.env.local` has correct `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Verify keys are from your Supabase project
- Restart the dev server

### Storage Upload Not Working
- Verify `profile-pics` bucket exists and is public
- Check storage policy allows authenticated uploads
- Check file size doesn't exceed bucket limits

### Email Confirmation Not Working
- Check spam/junk folder
- Verify SMTP settings in Supabase
- Check email provider isn't blocking Supabase emails

### Location Permission Denied
- Grant permission when prompted
- Go to app settings → location → allow access
- Restart app after granting permission

---

## Database Schema Overview

The app uses these main tables:

| Table | Purpose |
|-------|---------|
| `users` | User profiles and auth data |
| `events` | Event/party listings |
| `event_rsvps` | Event attendance tracking |
| `messages` | Direct messaging |
| `event_messages` | Event group chat |
| `connections` | Friend system |
| `event_photos` | Event photos |
| `notifications` | User notifications |
| `interests` | Predefined interests |

See `docs/DATABASE_SCHEMA.md` for full details.

---

## Next Steps

1. Review `docs/DATABASE_SCHEMA.md` for database structure
2. Check `src/` folder for app code
3. Implement Edge Functions for complex operations
4. Build out frontend screens
5. Add real-time features (Supabase Realtime)

---

## Useful Links

- Supabase Docs: https://supabase.com/docs
- React Native Docs: https://reactnative.dev
- Expo Docs: https://docs.expo.dev
- PostGIS Documentation: https://postgis.net/docs/

