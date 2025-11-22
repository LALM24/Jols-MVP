import React, { createContext, useState, useContext, useCallback } from 'react';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import { supabaseAdmin, supabase } from '../services/supabase';
import { useAuth } from './AuthContext';

const OnboardingContext = createContext({});

export const OnboardingProvider = ({ children }) => {
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState({
    profilePicUri: null,
    profilePicUrl: null,
    bio: '',
    location: null,
    locationPermissionGranted: false,
    interests: [],
    age: null,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skippedSteps, setSkippedSteps] = useState([]);

  // Update single field in onboarding data
  const updateOnboardingData = useCallback((field, value) => {
    setOnboardingData(prev => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  // Navigate to next step
  const nextStep = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, 4));
  }, []);

  // Navigate to previous step
  const previousStep = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }, []);

  // Skip current step
  const skipStep = useCallback(() => {
    setSkippedSteps(prev => [...prev, currentStep]);
    nextStep();
  }, [currentStep]);

  // Compress and upload profile picture
  const uploadProfilePicture = useCallback(async (imageUri) => {
    console.log('=== UPLOAD START ===');
    console.log('User object:', user);
    console.log('User ID:', user?.id);
    console.log('User email:', user?.email);

    if (!user) {
      console.error('No user found');
      return { url: null, error: 'User not authenticated' };
    }

    setUploading(true);

    try {
      console.log('Compressing image...');

      // Compress image
      const compressedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 800, height: 800 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      console.log('Image compressed:', compressedImage.uri);

      // Read file as base64
      console.log('Reading file as base64...');
      const base64Content = await FileSystem.readAsStringAsync(compressedImage.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      console.log('File read successfully, size (base64):', base64Content.length);

      // Check file size (max 5MB for Supabase)
      const estimatedSize = base64Content.length * 0.75;
      console.log('Estimated binary size:', estimatedSize);
      if (estimatedSize > 5000000) {
        setUploading(false);
        return { url: null, error: 'Image too large. Please choose a smaller image.' };
      }

      // Generate filename with user ID for better organization
      const filename = `${user.id}/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
      console.log('Generated filename:', filename);

      let uploadedData, uploadError;

      try {
        console.log('Converting base64 to binary for upload...');

        // Decode base64 to binary (as string first)
        const binaryString = atob(base64Content);

        // Convert to Uint8Array
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        console.log('Uploading binary data to bucket: profile-pics, file:', filename);

        // Use fetch API directly for more reliable uploads in React Native
        const { data: sessionData } = await supabase.auth.getSession();
        const authToken = sessionData?.session?.access_token;

        if (!authToken) {
          throw new Error('No authentication token available');
        }

        const response = await fetch(
          `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/profile-pics/${filename}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'image/jpeg',
              'Authorization': `Bearer ${authToken}`,
              'x-upsert': 'true',
            },
            body: bytes,
          }
        );

        console.log('Fetch upload response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Upload failed with status ${response.status}: ${errorText}`);
        }

        uploadedData = await response.json();
        uploadError = null;
        console.log('Upload response:', { uploadedData, uploadError, hasData: !!uploadedData });
      } catch (err) {
        console.error('Upload attempt failed:', err);
        console.error('Upload error type:', err.constructor.name);
        console.error('Upload error message:', err.message);
        uploadError = err;
      }

      if (uploadError) {
        console.error('Upload failed with error:', uploadError);
        console.error('Upload error message:', uploadError.message);
        console.error('Upload error code:', uploadError.code);
        setUploading(false);

        // Provide more specific error messages
        let userMessage = uploadError.message || 'Failed to upload image';
        if (userMessage.includes('not found')) {
          userMessage = 'Storage bucket not found. Please contact support.';
        } else if (userMessage.includes('unauthorized') || userMessage.includes('permission')) {
          userMessage = 'Permission denied. Please try again.';
        } else if (userMessage.includes('network') || userMessage.includes('timeout')) {
          userMessage = 'Network error. Please check your connection and try again.';
        } else if (userMessage.includes('bucket')) {
          userMessage = 'Storage service unavailable. Please try again.';
        }

        return { url: null, error: userMessage };
      }

      console.log('Upload successful:', uploadedData);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('profile-pics')
        .getPublicUrl(filename);

      console.log('Public URL:', urlData?.publicUrl);

      if (!urlData?.publicUrl) {
        console.error('No public URL returned');
        setUploading(false);
        return { url: null, error: 'Failed to get image URL' };
      }

      console.log('Upload complete, returning URL');
      setUploading(false);
      return { url: urlData.publicUrl, error: null };
    } catch (error) {
      console.error('Upload error:', error?.message);
      console.error('Error stack:', error?.stack);
      console.error('Full error:', error);
      setUploading(false);

      let errorMsg = error?.message || 'Unknown error';
      if (errorMsg.includes('network') || errorMsg.includes('fetch')) {
        errorMsg = 'Network error. Please check your internet connection.';
      }

      return { url: null, error: `Upload failed: ${errorMsg}` };
    }
  }, [user]);

  // Save all onboarding data directly to database
  const saveOnboardingData = useCallback(async (ageOverride = null) => {
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      setSaving(true);

      let { profilePicUrl, bio, location, interests, age: contextAge } = onboardingData;
      const age = ageOverride !== null ? ageOverride : contextAge;

      // Normalize profilePicUrl - convert false/empty to null
      if (!profilePicUrl || typeof profilePicUrl !== 'string') {
        profilePicUrl = null;
      }

      // Normalize other fields
      bio = bio && typeof bio === 'string' ? bio.trim() : null;
      interests = Array.isArray(interests) && interests.length > 0 ? interests : null;

      console.log('Saving onboarding data for user:', user.id);
      console.log('Data to save:', { profilePicUrl, bio, location, interests, age });

      // Prepare location
      let locationValue = null;
      if (location && location.latitude && location.longitude) {
        locationValue = `POINT(${location.longitude} ${location.latitude})`;
      }

      // Calculate profile completion percentage
      let completionPercent = 0;
      if (profilePicUrl) completionPercent += 20;
      if (bio && bio.length > 0) completionPercent += 15;
      if (location) completionPercent += 25;
      if (interests && interests.length >= 3) completionPercent += 20;
      if (age && age >= 18) completionPercent += 20;

      console.log('Profile completion percent:', completionPercent);
      console.log('Starting database UPSERT...');

      // Use UPSERT to create or update the user record
      // This ensures the record exists even if create-user function failed
      const { data, error } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: user.email,
          username: user.user_metadata?.username || `user_${user.id.slice(0, 8)}`,
          profile_pic_url: profilePicUrl,
          bio: bio,
          location: locationValue,
          interests: interests,
          age: age,
          profile_completion_percent: completionPercent,
          profile_completed: completionPercent >= 100,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id'
        })
        .select();

      console.log('Database UPSERT complete, response received');
      console.log('UPSERT error:', error);
      console.log('UPSERT data:', data);

      if (error) {
        console.error('Database update error:', error.message);
        console.error('Database error code:', error.code);
        console.error('Database error details:', error.details);
        setSaving(false);
        return { success: false, error: error.message };
      }

      console.log('Onboarding data saved successfully:', data);
      setSaving(false);
      return { success: true, error: null, completionPercent };

    } catch (error) {
      console.error('Save error:', error);
      console.error('Error message:', error?.message);
      setSaving(false);
      return { success: false, error: error?.message || 'Failed to save profile. Please try again.' };
    }
  }, [user, onboardingData]);

  const value = {
    currentStep,
    onboardingData,
    uploading,
    saving,
    skippedSteps,
    updateOnboardingData,
    nextStep,
    previousStep,
    skipStep,
    uploadProfilePicture,
    saveOnboardingData,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
};

export default OnboardingProvider;
