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
    console.log('Starting image upload for user:', user?.id);

    if (!user) {
      console.error('No user found');
      return { url: null, error: 'User not authenticated' };
    }

    try {
      setUploading(true);
      console.log('Compressing image...');

      // Compress image
      const compressedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 800, height: 800 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      console.log('Image compressed:', compressedImage.uri);

      // Read the compressed image file as base64
      console.log('Reading file as base64...');
      const base64 = await FileSystem.readAsStringAsync(compressedImage.uri, {
        encoding: 'base64',
      });
      console.log('Base64 length:', base64.length);

      // Convert base64 to binary for size check
      const binarySize = base64.length * 0.75; // Approximate binary size from base64
      console.log('Binary size estimate:', binarySize);

      // Check file size (max 500KB)
      if (binarySize > 500000) {
        setUploading(false);
        return { url: null, error: 'Image too large. Please choose a smaller image.' };
      }

      // Generate filename
      const filename = `${user.id}_${Date.now()}.jpg`;
      console.log('Uploading to storage:', filename);

      // Upload to Supabase Storage
      const userClient = supabaseAdmin || supabase;

      const { error: uploadError } = await userClient.storage
        .from('profile-pics')
        .upload(filename, decode(base64), {
          cacheControl: '3600',
          upsert: true,
          contentType: 'image/jpeg',
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        setUploading(false);
        return { url: null, error: 'Failed to upload image. Please try again.' };
      }

      console.log('Upload successful, getting public URL...');
      // Get public URL
      const { data } = userClient.storage
        .from('profile-pics')
        .getPublicUrl(filename);

      if (!data?.publicUrl) {
        console.error('No public URL returned');
        setUploading(false);
        return { url: null, error: 'Failed to get image URL' };
      }

      console.log('Image upload complete:', data.publicUrl);
      setUploading(false);
      return { url: data.publicUrl, error: null };
    } catch (error) {
      console.error('Image upload error:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      setUploading(false);
      return { url: null, error: 'Failed to upload image. Please try again.' };
    }
  }, [user]);

  // Helper function to decode base64 to binary
  const decode = (base64String) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let result = new Uint8Array(Math.floor((base64String.length * 3) / 4));
    let i = 0, j = 0;

    for (; i < base64String.length; i += 4) {
      const a = chars.indexOf(base64String.charAt(i));
      const b = chars.indexOf(base64String.charAt(i + 1));
      const c = chars.indexOf(base64String.charAt(i + 2));
      const d = chars.indexOf(base64String.charAt(i + 3));

      const bitmap = (a << 18) | (b << 12) | (c << 6) | d;

      result[j++] = (bitmap >> 16) & 255;
      if (c !== 64) result[j++] = (bitmap >> 8) & 255;
      if (d !== 64) result[j++] = bitmap & 255;
    }

    return result.slice(0, j);
  };

  // Save all onboarding data to Supabase
  const saveOnboardingData = useCallback(async () => {
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      setSaving(true);

      const { profilePicUrl, bio, location, interests, age } = onboardingData;

      // Calculate profile completion percentage
      let completionPercent = 0;
      if (profilePicUrl) completionPercent += 20;
      if (bio && bio.length > 0) completionPercent += 15;
      if (location) completionPercent += 25;
      if (interests.length >= 3) completionPercent += 20;
      if (age && age >= 18) completionPercent += 20;

      // Prepare location for PostGIS
      let locationValue = null;
      if (location) {
        locationValue = `SRID=4326;POINT(${location.longitude} ${location.latitude})`;
      }

      // Update users table (use upsert in case user record doesn't exist)
      const userClient = supabaseAdmin || supabase;

      console.log('Saving onboarding data for user:', user.id);
      console.log('Completion percent:', completionPercent);

      // Get username from user metadata if available, otherwise use email prefix
      let username = user.user_metadata?.username || user.email?.split('@')[0] || `user_${user.id.slice(0, 8)}`;
      console.log('Using username:', username);

      const { error: updateError, data: updateData } = await userClient
        .from('users')
        .update({
          email: user.email,
          username: username,
          profile_pic_url: profilePicUrl,
          bio: bio || null,
          location: locationValue,
          interests: interests.length > 0 ? interests : null,
          age: age,
          profile_completion_percent: completionPercent,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      console.log('Update response:', { hasError: !!updateError, dataCount: updateData?.length || 0 });

      if (updateError) {
        console.error('Update error:', updateError);
        setSaving(false);
        return { success: false, error: 'Failed to save profile. Please try again.' };
      }

      setSaving(false);
      return { success: true, error: null, completionPercent };
    } catch (error) {
      console.error('Save error:', error);
      setSaving(false);
      return { success: false, error: 'Failed to save profile. Please try again.' };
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
