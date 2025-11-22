import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase, supabaseAdmin } from '../services/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);
  const [ageVerified, setAgeVerified] = useState(false);

  // Input validation
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 8;
  };

  const validateUsername = (username) => {
    return /^[a-zA-Z0-9_]{3,30}$/.test(username);
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^\+\d{10,15}$/;
    return phoneRegex.test(phone);
  };

  // Map Supabase errors to user-friendly messages
  const mapErrorMessage = (error) => {
    if (!error) return null;

    const message = error.message?.toLowerCase() || '';
    const code = error.code;

    if (message.includes('user already registered') || message.includes('duplicate key')) {
      return 'An account with this email already exists';
    }
    if (message.includes('invalid login credentials')) {
      return 'Incorrect email or password';
    }
    if (message.includes('email not confirmed')) {
      return 'Please verify your email address';
    }
    if (message.includes('weak password')) {
      return 'Password must be at least 8 characters';
    }
    if (message.includes('invalid phone')) {
      return 'Please enter a valid phone number';
    }
    if (message.includes('otp')) {
      return 'Invalid or expired verification code';
    }
    if (message.includes('network')) {
      return 'Network error. Please check your connection.';
    }
    if (message.includes('email limit') || message.includes('rate limit') || message.includes('too many')) {
      return 'Too many signup attempts. Please wait a few minutes and try again.';
    }

    return error.message || 'An error occurred. Please try again.';
  };

  // Mark age as verified - user can now access the app
  const markAgeVerified = () => {
    setAgeVerified(true);
  };

  // Check if age has been verified (user has completed age verification screen)
  const checkAgeVerified = async (userId) => {
    try {
      console.log('Checking if age verified for user:', userId);

      // Use regular supabase client (user can read their own record via RLS)
      const { data, error } = await supabase
        .from('users')
        .select('age')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error checking age:', error);
        return false;
      }

      // Handle case where user record doesn't exist
      if (!data) {
        console.log('User record not found for user:', userId);
        return false;
      }

      const userAge = data.age;
      console.log('User age:', userAge);
      console.log('Age verified:', userAge && userAge >= 18);
      return userAge && userAge >= 18;
    } catch (err) {
      console.error('Age check error:', err);
      return false;
    }
  };

  // Check if profile is complete
  const checkProfileCompletion = async (userId) => {
    try {
      console.log('Checking profile completion for user:', userId);

      // Always use supabaseAdmin to bypass RLS
      // If supabaseAdmin is not available, user profile is incomplete
      if (!supabaseAdmin) {
        console.log('Admin client not available, skipping profile check');
        return false;
      }

      const { data, error } = await supabaseAdmin
        .from('users')
        .select('profile_completion_percent')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error checking profile:', error);
        console.error('Error code:', error.code);
        console.error('Error details:', error.details);
        return false;
      }

      // Handle case where user record doesn't exist
      if (!data) {
        console.log('User record not found for user:', userId);
        console.log('User may not have started onboarding yet');
        return false;
      }

      const completionPercent = data.profile_completion_percent || 0;
      console.log('Profile completion percent:', completionPercent);
      console.log('Profile is complete:', completionPercent >= 100);
      return completionPercent >= 100;
    } catch (err) {
      console.error('Profile check error:', err);
      console.error('Error message:', err?.message);
      return false;
    }
  };

  // Refresh profile completion status (for after onboarding saves)
  const refreshProfileStatus = async () => {
    if (user) {
      try {
        // Wait a moment for database to propagate the changes
        // Using a longer timeout to ensure the update is visible
        await new Promise(resolve => setTimeout(resolve, 1000));

        const isProfileComplete = await checkProfileCompletion(user.id);
        setProfileComplete(isProfileComplete);
        console.log('Profile status refreshed:', isProfileComplete);

        // If still not complete after initial wait, try again with longer timeout
        if (!isProfileComplete) {
          console.log('Profile not yet complete, waiting longer and retrying...');
          await new Promise(resolve => setTimeout(resolve, 1500));
          const retryComplete = await checkProfileCompletion(user.id);
          if (retryComplete) {
            setProfileComplete(true);
            console.log('Profile complete on retry');
          } else {
            // Final retry with even longer wait
            console.log('Still not complete, final retry...');
            await new Promise(resolve => setTimeout(resolve, 2000));
            const finalRetry = await checkProfileCompletion(user.id);
            setProfileComplete(finalRetry);
            console.log('Final retry result:', finalRetry);
          }
        }
      } catch (error) {
        console.error('Error refreshing profile status:', error);
      }
    }
  };

  // Sign up with email and password
  const signUp = async (email, password, username) => {
    try {
      console.log('Starting signup for email:', email);

      // Validate inputs
      if (!validateEmail(email)) {
        return { data: null, error: { message: 'Please enter a valid email address' } };
      }
      if (!validatePassword(password)) {
        return { data: null, error: { message: 'Password must be at least 8 characters' } };
      }
      if (!validateUsername(username)) {
        return { data: null, error: { message: 'Username must be 3-30 characters (letters, numbers, underscores only)' } };
      }

      // Check if username exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('username')
        .eq('username', username)
        .single();

      if (existingUser) {
        return { data: null, error: { message: 'This username is already taken' } };
      }

      // Sign up
      console.log('Creating auth user...');
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.EXPO_PUBLIC_APP_URL}/auth/callback`,
        },
      });
      console.log('Auth signup response:', { hasData: !!signUpData, hasError: !!signUpError, userId: signUpData?.user?.id });

      if (signUpError) {
        // Allow signup to proceed if error is just about email limit/rate limit
        // The user still gets created in auth, just without the confirmation email
        const errorMsg = signUpError.message?.toLowerCase() || '';
        if (errorMsg.includes('email limit') || errorMsg.includes('rate limit') || errorMsg.includes('too many')) {
          console.warn('Email limit hit but user created in auth system:', signUpData?.user?.id);
          // Continue with signup even though confirmation email couldn't be sent
          // Check if user exists in signUpData
          if (!signUpData?.user) {
            console.error('Email limit error but no user created');
            return { data: null, error: { message: 'Signup failed: Email limit reached and user could not be created' } };
          }
        } else {
          return { data: null, error: { message: mapErrorMessage(signUpError) } };
        }
      }

      // Check if we have a user at all
      if (!signUpData || !signUpData.user) {
        console.error('Signup failed: No user data returned', { signUpData });
        return { data: null, error: { message: 'Signup failed: Could not create user account' } };
      }

      // IMPORTANT: Set the session BEFORE inserting into the users table
      // This ensures auth.uid() is available for RLS policies
      if (signUpData.session) {
        console.log('Setting session before user insert...');
        const { error: setSessionError } = await supabase.auth.setSession(signUpData.session);
        if (setSessionError) {
          console.error('Error setting session:', setSessionError);
        } else {
          console.log('Session set successfully');
        }

        // Wait a moment for session to propagate
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log('Session propagation wait complete');
      } else {
        console.warn('No session in signUpData');
      }

      // Create user record directly via client with INSERT
      // Use INSERT instead of UPSERT to ensure the row is created
      console.log('Creating user record in database:', signUpData.user.id);

      try {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .insert({
            id: signUpData.user.id,
            email,
            username,
            profile_completion_percent: 0,
            created_at: new Date().toISOString(),
          })
          .select();

        if (userError) {
          console.error('Error creating user record:', userError);
          console.error('Error message:', userError.message);
          console.error('Error code:', userError.code);
          console.error('Error details:', userError.details);
          console.error('Error status:', userError.status);
          console.error('Full error object:', JSON.stringify(userError, null, 2));
          console.log('Will retry during onboarding save');
        } else {
          console.log('User record created successfully:', userData);
          console.log('Created user ID:', userData?.[0]?.id);
        }
      } catch (createUserError) {
        console.error('Error creating user record:', createUserError);
        console.log('Will retry during onboarding save');
      }

      console.log('Setting user state...');
      setUser(signUpData.user);
      setSession(signUpData.session);
      setProfileComplete(false);

      console.log('Signup complete, returning success');
      return { data: signUpData, error: null };
    } catch (err) {
      console.error('Signup error:', err);
      console.error('Signup error stack:', err?.stack);
      return { data: null, error: { message: 'An unexpected error occurred' } };
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      if (!validateEmail(email)) {
        return { data: null, error: { message: 'Please enter a valid email address' } };
      }
      if (!validatePassword(password)) {
        return { data: null, error: { message: 'Password must be at least 8 characters' } };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { data: null, error: { message: mapErrorMessage(error) } };
      }

      // Fetch user record to check profile completion
      const isProfileComplete = await checkProfileCompletion(data.user.id);

      setUser(data.user);
      setSession(data.session);
      setProfileComplete(isProfileComplete);

      console.log('User signed in:', data.user.id);
      return { data, error: null };
    } catch (err) {
      console.error('Sign in error:', err);
      return { data: null, error: { message: 'An unexpected error occurred' } };
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'exp://localhost:19000',
        },
      });

      if (error) {
        return { data: null, error: { message: mapErrorMessage(error) } };
      }

      return { data, error: null };
    } catch (err) {
      console.error('Google sign in error:', err);
      return { data: null, error: { message: 'Failed to sign in with Google' } };
    }
  };

  // Sign in with Apple
  const signInWithApple = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: 'exp://localhost:19000',
        },
      });

      if (error) {
        return { data: null, error: { message: mapErrorMessage(error) } };
      }

      return { data, error: null };
    } catch (err) {
      console.error('Apple sign in error:', err);
      return { data: null, error: { message: 'Failed to sign in with Apple' } };
    }
  };

  // Initiate phone authentication
  const initiatePhoneAuth = async (phoneNumber) => {
    try {
      if (!validatePhone(phoneNumber)) {
        return { data: null, error: { message: 'Please enter a valid phone number (e.g., +27812345678)' } };
      }

      const { data, error } = await supabase.auth.signInWithOtp({
        phone: phoneNumber,
      });

      if (error) {
        return { data: null, error: { message: mapErrorMessage(error) } };
      }

      return { data, error: null };
    } catch (err) {
      console.error('Phone auth error:', err);
      return { data: null, error: { message: 'Failed to initiate phone authentication' } };
    }
  };

  // Verify phone OTP
  const verifyPhoneOTP = async (phoneNumber, otp) => {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: otp,
        type: 'sms',
      });

      if (error) {
        return { data: null, error: { message: mapErrorMessage(error) } };
      }

      // Create user record if first time
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('id', data.user.id)
        .single();

      if (!userData) {
        // User doesn't exist, create their record
        const username = `user_${phoneNumber.slice(-4)}`;
        const { error: insertError } = await supabase
          .from('users')
          .insert([
            {
              id: data.user.id, // Must match auth.uid() for RLS policy
              phone: phoneNumber,
              username,
              profile_completion_percent: 0,
              created_at: new Date().toISOString(),
            },
          ]);

        if (insertError) {
          console.error('Error creating phone auth user record:', insertError);
          // Don't fail the entire auth, user is authenticated
          // They can retry profile creation later
        }
      }

      setUser(data.user);
      setSession(data.session);
      setProfileComplete(false);

      return { data, error: null };
    } catch (err) {
      console.error('Phone OTP verification error:', err);
      return { data: null, error: { message: 'Failed to verify code' } };
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { error: { message: mapErrorMessage(error) } };
      }

      setUser(null);
      setSession(null);
      setProfileComplete(false);

      return { error: null };
    } catch (err) {
      console.error('Sign out error:', err);
      return { error: { message: 'Failed to sign out' } };
    }
  };

  // Check session on app load
  const checkSession = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Session check error:', error);
        setLoading(false);
        return;
      }

      if (data.session) {
        const isAgeVerified = await checkAgeVerified(data.session.user.id);
        const isProfileComplete = await checkProfileCompletion(data.session.user.id);
        setUser(data.session.user);
        setSession(data.session);
        setAgeVerified(isAgeVerified);
        setProfileComplete(isProfileComplete);
        console.log('Session restored:', data.session.user.id);
      }

      setLoading(false);
    } catch (err) {
      console.error('Session check error:', err);
      setLoading(false);
    }
  };

  // Listen for auth changes
  useEffect(() => {
    checkSession();

    const subscription = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);

        if (session) {
          const isAgeVerified = await checkAgeVerified(session.user.id);
          const isProfileComplete = await checkProfileCompletion(session.user.id);
          setUser(session.user);
          setSession(session);
          setAgeVerified(isAgeVerified);
          setProfileComplete(isProfileComplete);
        } else {
          setUser(null);
          setSession(null);
          setAgeVerified(false);
          setProfileComplete(false);
        }
      }
    );

    return () => {
      // Handle different Supabase SDK versions
      if (subscription?.data?.subscription) {
        subscription.data.subscription.unsubscribe();
      } else if (subscription?.unsubscribe) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const value = {
    user,
    session,
    loading,
    profileComplete,
    ageVerified,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithApple,
    initiatePhoneAuth,
    verifyPhoneOTP,
    signOut,
    refreshProfileStatus,
    markAgeVerified,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
