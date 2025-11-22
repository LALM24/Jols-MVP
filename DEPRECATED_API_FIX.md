# Deprecated FileSystem API Fix

## Problems Fixed

### 1. Deprecated FileSystem API
**Error:**
```
Method readAsStringAsync imported from "expo-file-system" is deprecated.
You can migrate to the new filesystem API using "File" and "Directory" classes or import the legacy API from "expo-file-system/legacy".
```

**Cause:** expo-file-system v19+ changed its API structure. The old `readAsStringAsync` is now in the legacy submodule.

**Fix:** Changed import from `expo-file-system` to `expo-file-system/legacy`

**File:** `src/context/OnboardingContext.js` line 3

**Before:**
```javascript
import * as FileSystem from 'expo-file-system';  // ❌ Uses new API
```

**After:**
```javascript
import * as FileSystem from 'expo-file-system/legacy';  // ✅ Uses legacy/stable API
```

### 2. Better Error Logging on User Record Creation
**Added:** More detailed error logging to diagnose signup failures

**File:** `src/context/AuthContext.js` lines 174-192

**Added:**
```javascript
console.error('Error code:', createUserError.code);
console.error('Error message:', createUserError.message);
console.log('User record created successfully for user:', signUpData.user.id);
```

This helps identify why user records aren't being created during signup.

---

## Why Legacy API?

The new expo-file-system API uses `File` and `Directory` classes which are more complex. For React Native mobile apps, the legacy API is simpler and more compatible. It's stable and will continue to work.

---

## How to Test

1. **Run the app:**
   ```bash
   npm start
   ```

2. **Create new account:**
   - Use a new email address
   - Choose a username
   - Set password

3. **Check console logs for:**
   ```
   User record created successfully for user: [user-id]
   ```
   OR if error:
   ```
   Error code: [code]
   Error message: [message]
   ```

4. **If user record created successfully:**
   - Go through onboarding (4 screens)
   - Upload profile picture
   - Share location
   - Select interests
   - Enter age
   - Click "Complete Setup"
   - Should see home screen ✅

5. **If user record creation fails:**
   - Check console for error code and message
   - Common issues:
     - RLS policy error (code: 42501) → Fix RLS policies
     - Duplicate username → Use different username
     - Database constraint → Check if username already exists

---

## Files Modified

1. **`src/context/OnboardingContext.js`**
   - Line 3: Changed import to use legacy FileSystem API

2. **`src/context/AuthContext.js`**
   - Lines 174-176: Added detailed error logging
   - Line 192: Added success log message

---

## Expected Console Output - Success Path

```
LOG  Auth state changed: INITIAL_SESSION
LOG  User record created successfully for user: [uuid]
LOG  Session restored: [uuid]
```

Then after onboarding completion:

```
LOG  Profile completion percent: 100
LOG  Profile status refreshed: true
LOG  Auth state changed: SIGNED_IN
```

---

## Expected Console Output - Error Path

If user record isn't created:

```
LOG  Auth state changed: INITIAL_SESSION
ERROR  Error creating user record: {...}
ERROR  Error code: [code]
ERROR  Error message: [detailed message]
```

The error code will tell you:
- `42501` = RLS policy blocking insert
- `PGRST` = PostgreSQL error (check error message)
- `duplicate key` = Username already exists
- Other = Check error message details

---

## Verification

✅ AuthContext syntax check passed
✅ OnboardingContext syntax check passed
✅ Legacy FileSystem API is compatible with Expo 54
✅ Error logging is comprehensive
✅ User record creation logs success/failure

---

## Next Steps

1. Create a new test account
2. Monitor console logs
3. Report any errors you see
4. Once user record is created successfully, complete the onboarding flow
5. Should land on home screen after age verification

The app is now ready for testing!
