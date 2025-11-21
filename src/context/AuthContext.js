import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase, supabaseAdmin } from '../services/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);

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

    return error.message || 'An error occurred. Please try again.';
  };

  // Check if profile is complete
  const checkProfileCompletion = async (userId) => {
    try {
      // Use supabaseAdmin if available (bypasses RLS), otherwise use regular client
      const client = supabaseAdmin || supabase;

      const { data, error } = await client
        .from('users')
        .select('profile_completion_percent')
        .eq('id', userId);

      if (error) {
        console.error('Error checking profile:', error);
        return false;
      }

      // Handle case where user record doesn't exist
      if (!data || data.length === 0) {
        console.log('User record not found for user:', userId);
        return false;
      }

      const completionPercent = data[0]?.profile_completion_percent || 0;
      console.log('Profile completion percent:', completionPercent);
      return completionPercent >= 100;
    } catch (err) {
      console.error('Profile check error:', err);
      return false;
    }
  };

  // Refresh profile completion status (for after onboarding saves)
  const refreshProfileStatus = async () => {
    if (user) {
      try {
        // Wait a moment for database to propagate the changes
        await new Promise(resolve => setTimeout(resolve, 500));

        const isProfileComplete = await checkProfileCompletion(user.id);
        setProfileComplete(isProfileComplete);
        console.log('Profile status refreshed:', isProfileComplete);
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
      });
      console.log('Auth signup response:', { hasData: !!signUpData, hasError: !!signUpError });

      if (signUpError) {
        return { data: null, error: { message: mapErrorMessage(signUpError) } };
      }

      // IMPORTANT: Set the session BEFORE inserting into the users table
      // This ensures auth.uid() is available for RLS policies
      if (signUpData.session) {
        const { error: setSessionError } = await supabase.auth.setSession(signUpData.session);
        if (setSessionError) {
          console.error('Error setting session:', setSessionError);
        }

        // Wait a moment for session to propagate
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Create user record using service role (bypasses RLS for server-side operations)
      // This is the standard pattern for post-signup user creation
      const userClient = supabaseAdmin || supabase;
      const isUsingAdmin = !!supabaseAdmin;
      console.log('Creating user record with client:', isUsingAdmin ? 'supabaseAdmin' : 'supabase (may hit RLS)');
      console.log('Service role key available:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

      // Try to upsert the user record (create if doesn't exist, update if does)
      const { error: createUserError, data: createUserData } = await supabase
        .from('users')
        .upsert(
          {
            id: signUpData.user.id, // Must match auth user ID
            email,
            username,
            profile_completion_percent: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        )
        .select();

      console.log('Create user upsert response:', { hasError: !!createUserError, dataRows: createUserData?.length || 0 });

      if (createUserError) {
        console.error('Error creating user record:', createUserError);
        console.error('Error code:', createUserError.code);
        console.error('Error message:', createUserError.message);

        // Handle RLS policy errors specifically
        if (createUserError.code === '42501' || createUserError.message?.includes('row-level security')) {
          return {
            data: null,
            error: {
              message: 'RLS policy error: Make sure all 4 RLS policies are correctly applied to the users table',
              code: 'RLS_POLICY_ERROR'
            }
          };
        }

        return { data: null, error: { message: 'Failed to create user profile' } };
      }

      console.log('User record created/updated successfully for user:', signUpData.user.id);

      // Verify the record was actually created by checking the response data
      const recordCreated = createUserData && createUserData.length > 0;
      console.log('Verification - user record upserted successfully:', recordCreated);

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
        const isProfileComplete = await checkProfileCompletion(data.session.user.id);
        setUser(data.session.user);
        setSession(data.session);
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

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);

        if (session) {
          const isProfileComplete = await checkProfileCompletion(session.user.id);
          setUser(session.user);
          setSession(session);
          setProfileComplete(isProfileComplete);
        } else {
          setUser(null);
          setSession(null);
          setProfileComplete(false);
        }
      }
    );

    return () => {
      authListener?.unsubscribe();
    };
  }, []);

  const value = {
    user,
    session,
    loading,
    profileComplete,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithApple,
    initiatePhoneAuth,
    verifyPhoneOTP,
    signOut,
    refreshProfileStatus,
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
