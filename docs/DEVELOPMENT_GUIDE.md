# JOLS APP - DEVELOPMENT GUIDE

## Project Structure

```
jols-app/
├── docs/                          # Documentation
│   ├── QUICK_START.md            # Setup guide
│   ├── DATABASE_SCHEMA.md        # Database structure
│   └── DEVELOPMENT_GUIDE.md      # This file
│
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── CustomButton.js
│   │   ├── CustomTextInput.js
│   │   ├── LoadingSpinner.js
│   │   └── ...
│   │
│   ├── screens/                  # App screens/pages
│   │   ├── auth/                # Authentication screens
│   │   │   ├── LoginScreen.js
│   │   │   ├── SignupScreen.js
│   │   │   └── ...
│   │   ├── onboarding/          # User setup flow
│   │   │   ├── BasicInfoScreen.js
│   │   │   ├── LocationScreen.js
│   │   │   ├── InterestsScreen.js
│   │   │   └── AgeVerificationScreen.js
│   │   └── main/                # Main app screens
│   │       ├── HomeScreen.js    # Event discovery
│   │       ├── JolsScreen.js    # Create/manage events
│   │       ├── MessagesScreen.js
│   │       └── ProfileScreen.js
│   │
│   ├── context/                  # React Context (state management)
│   │   ├── AuthContext.js        # Authentication state
│   │   └── OnboardingContext.js  # Onboarding state
│   │
│   ├── navigation/               # Navigation setup
│   │   ├── AuthNavigator.js      # Auth screens navigation
│   │   ├── OnboardingNavigator.js # Onboarding navigation
│   │   └── MainNavigator.js      # Main app navigation
│   │
│   ├── services/                 # External services
│   │   └── supabase.ts          # Supabase client setup
│   │
│   ├── constants/                # App constants
│   │   └── colors.ts            # Color theme
│   │
│   ├── utils/                    # Utility functions
│   └── hooks/                    # Custom React hooks
│
├── supabase/
│   ├── migrations/               # Database migrations
│   │   └── 20251122_001_initial_schema.sql
│   ├── functions/                # Edge Functions (server code)
│   └── config.toml              # Supabase config
│
├── App.js                        # Root component
├── app.json                      # Expo configuration
├── package.json                  # Dependencies
├── .env.local                    # Environment variables (not in git)
└── README.md                     # Project overview
```

---

## Core Concepts

### Authentication Flow

```
User Opens App
    ↓
AuthContext checks session
    ├─ No session → AuthNavigator (Login/Signup)
    ├─ Session + incomplete profile → OnboardingNavigator
    └─ Session + complete profile → MainNavigator
```

### State Management

- **AuthContext**: User authentication, session, profile completion
- **OnboardingContext**: User data during signup/onboarding
- **Redux/Zustand**: (Optional) for complex global state later

### Navigation Structure

```
RootNavigator (App.js)
├── AuthNavigator (if not logged in)
│   ├── LoginScreen
│   ├── SignupScreen
│   └── ProfileSetupPromptScreen
├── OnboardingNavigator (if logged in but profile incomplete)
│   ├── BasicInfoScreen
│   ├── LocationScreen
│   ├── InterestsScreen
│   └── AgeVerificationScreen
└── MainNavigator (if logged in + profile complete)
    ├── HomeScreen (Explore tab)
    ├── JolsScreen (Events tab)
    ├── MessagesScreen (Chat tab)
    └── ProfileScreen (Profile tab)
```

---

## Key Development Areas

### 1. Authentication (`src/context/AuthContext.js`)

Handles:
- Email/password signup and login
- Session persistence
- User profile data fetching
- Profile completion checking

**Key Functions:**
- `signUp(email, password, username)` - Create new account
- `signIn(email, password)` - Log in existing user
- `signOut()` - Log out user
- `checkProfileCompletion(userId)` - Check if onboarding done

### 2. Onboarding (`src/context/OnboardingContext.js`)

Handles:
- Profile picture upload
- Bio and interests management
- Location collection
- Age verification
- Saving all data to database

**Key Functions:**
- `uploadProfilePicture(imageUri)` - Upload and compress image
- `updateOnboardingData(field, value)` - Update form state
- `saveOnboardingData()` - Save all data to database

### 3. Supabase Integration (`src/services/supabase.ts`)

```typescript
import { createClient } from '@supabase/supabase-js';

// Create authenticated client
export const supabase = createClient(SUPABASE_URL, ANON_KEY);

// Usage in components:
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId);
```

---

## Common Tasks

### Adding a New Screen

1. Create file: `src/screens/section/ScreenName.js`
2. Import navigation and context:
   ```javascript
   import { useNavigation } from '@react-navigation/native';
   import { useAuth } from '../context/AuthContext';
   ```
3. Define component with navigation:
   ```javascript
   const ScreenName = ({ navigation }) => {
     const { user } = useAuth();
     return (
       <SafeAreaView>
         {/* Screen content */}
       </SafeAreaView>
     );
   };
   export default ScreenName;
   ```
4. Add to appropriate Navigator file

### Adding a Component

1. Create file: `src/components/ComponentName.js`
2. Keep components reusable and isolated
3. Accept props for flexibility:
   ```javascript
   const CustomButton = ({ title, onPress, variant }) => {
     return <TouchableOpacity onPress={onPress}>
       <Text>{title}</Text>
     </TouchableOpacity>;
   };
   ```

### Querying the Database

```javascript
// Simple query
const { data: users, error } = await supabase
  .from('users')
  .select('*')
  .limit(10);

// With filtering
const { data: events } = await supabase
  .from('events')
  .select('*')
  .eq('creator_id', userId)
  .order('created_at', { ascending: false });

// With joins
const { data: eventWithRSVPs } = await supabase
  .from('events')
  .select(`
    *,
    event_rsvps(status, user_id)
  `)
  .eq('id', eventId);
```

### Uploading Files

```javascript
const bucket = supabase.storage.from('profile-pics');

const { data, error } = await bucket.upload(filename, file);

if (!error) {
  const { data: publicUrl } = bucket.getPublicUrl(filename);
  console.log(publicUrl.publicUrl); // URL to use
}
```

### Real-time Subscriptions (Advanced)

```javascript
const subscription = supabase
  .from('messages')
  .on('*', payload => {
    console.log('New message:', payload.new);
  })
  .subscribe();

// Unsubscribe when component unmounts
useEffect(() => {
  return () => {
    subscription?.unsubscribe();
  };
}, []);
```

---

## Development Workflow

### 1. Feature Development

1. Create a new branch: `git checkout -b feature/feature-name`
2. Implement feature with proper error handling
3. Test on iOS and Android simulators
4. Create PR with clear description
5. Merge to main after review

### 2. Testing

```bash
# Run on iOS Simulator
npm start
# Press 'i'

# Run on Android Emulator
npm start
# Press 'a'

# Run on Web
npm start
# Press 'w'
```

### 3. Debugging

Use React Native Debugger or Chrome DevTools:
- Console logs: `console.log('message')`
- Network debugging: Flipper
- Component inspection: React DevTools

### 4. Performance Tips

- Use `React.memo()` for expensive components
- Implement pagination for long lists
- Compress images before upload
- Use FlatList for lists (not ScrollView)
- Lazy load non-critical data

---

## Environment Variables

Create `.env.local` in project root:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

**Never commit** `.env.local` to git!

---

## Common Libraries Used

| Library | Purpose |
|---------|---------|
| react-native | Mobile UI framework |
| expo | Managed React Native |
| @react-navigation | Navigation |
| @supabase/supabase-js | Backend client |
| expo-image-picker | Camera/photo access |
| expo-location | GPS location |
| @expo/vector-icons | Icons |
| date-fns | Date formatting |

---

## Deployment Checklist

Before deploying to production:

- [ ] All screens implemented and tested
- [ ] Error handling on all API calls
- [ ] Loading states implemented
- [ ] Network error handling
- [ ] Input validation on forms
- [ ] Images optimized and compressed
- [ ] Database indexes created
- [ ] RLS policies configured (security)
- [ ] Environment variables set correctly
- [ ] Build tested on real devices
- [ ] Performance optimized
- [ ] Crash reporting configured

---

## Resources

- **React Native Docs:** https://reactnative.dev/docs
- **Expo Docs:** https://docs.expo.dev
- **Supabase Docs:** https://supabase.com/docs
- **Navigation Guide:** https://reactnavigation.org
- **TypeScript Guide:** https://www.typescriptlang.org/docs/

---

## Getting Help

1. Check existing code for similar patterns
2. Read relevant documentation
3. Check Supabase logs: Dashboard → Logs
4. Use React Native Debugger for debugging
5. Test on actual device if simulator issue

