import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useOnboarding } from '../../context/OnboardingContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import CustomTextInput from '../../components/CustomTextInput';
import CustomButton from '../../components/CustomButton';
import ProgressDots from '../../components/ProgressDots';

const BasicInfoScreen = ({ navigation }) => {
  const { onboardingData, updateOnboardingData, uploadProfilePicture, nextStep, skipStep, uploading } = useOnboarding();
  const { signOut } = useAuth();
  const [bioError, setBioError] = useState('');

  const handleImagePick = async () => {
    try {
      console.log('handleImagePick called');
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log('Media library permission status:', status);
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow access to your photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType ? [ImagePicker.MediaType.Image] : 'Images',
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      console.log('Image picker result:', result.canceled ? 'canceled' : 'selected');
      if (!result.canceled) {
        const imageUri = result.assets[0].uri;
        console.log('Selected image URI:', imageUri);
        updateOnboardingData('profilePicUri', imageUri);

        // Upload image
        console.log('Starting image upload...');
        const { url, error } = await uploadProfilePicture(imageUri);
        if (url) {
          console.log('Image uploaded successfully:', url);
          updateOnboardingData('profilePicUrl', url);
          // Wait a moment for state to update and render
          await new Promise(resolve => setTimeout(resolve, 500));
          console.log('State update complete');
        } else if (error) {
          console.error('Image upload failed:', error);
          Alert.alert('Upload Failed', error);
          updateOnboardingData('profilePicUri', null);
        }
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleCameraCapture = async () => {
    try {
      console.log('handleCameraCapture called');
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      console.log('Camera permission status:', status);
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow camera access');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaType ? [ImagePicker.MediaType.Image] : 'Images',
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      console.log('Camera result:', result.canceled ? 'canceled' : 'captured');
      if (!result.canceled) {
        const imageUri = result.assets[0].uri;
        console.log('Captured image URI:', imageUri);
        updateOnboardingData('profilePicUri', imageUri);

        // Upload image
        console.log('Starting image upload...');
        const { url, error } = await uploadProfilePicture(imageUri);
        if (url) {
          console.log('Image uploaded successfully:', url);
          updateOnboardingData('profilePicUrl', url);
          // Wait a moment for state to update and render
          await new Promise(resolve => setTimeout(resolve, 500));
          console.log('State update complete');
        } else if (error) {
          console.error('Image upload failed:', error);
          Alert.alert('Upload Failed', error);
          updateOnboardingData('profilePicUri', null);
        }
      }
    } catch (err) {
      console.error('Camera capture error:', err);
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
    }
  };

  const showImageOptions = () => {
    console.log('showImageOptions called');
    Alert.alert(
      'Add Photo',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: () => {
          console.log('Take Photo option pressed');
          handleCameraCapture();
        }},
        { text: 'Choose from Library', onPress: () => {
          console.log('Choose from Library option pressed');
          handleImagePick();
        }},
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleNext = () => {
    updateOnboardingData('bio', onboardingData.bio);
    navigation.navigate('Location');
  };

  const handleSkip = () => {
    if (!onboardingData.profilePicUrl && !onboardingData.bio) {
      Alert.alert(
        'Skip this step?',
        'You can add a photo and bio later in your profile',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Skip', onPress: () => navigation.navigate('Location') },
        ]
      );
    } else {
      navigation.navigate('Location');
    }
  };

  const handleBack = () => {
    Alert.alert(
      'Go back to signup?',
      'You will lose your onboarding progress',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Go Back', style: 'destructive', onPress: async () => {
          // Sign out to return to auth screens
          await signOut();
          // Navigate to login after signout
          navigation.navigate('Login');
        } },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack}>
              <Ionicons name="chevron-back" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.progress}>1 of 4</Text>
            <TouchableOpacity onPress={handleSkip}>
              <Text style={styles.skip}>Skip</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Tell us about yourself</Text>
          <Text style={styles.description}>Add a photo and write a short bio</Text>

          {/* Profile Picture Section */}
          <View style={styles.pictureSectionContainer}>
            <TouchableOpacity
              onPress={showImageOptions}
              disabled={uploading}
              style={styles.picturePickerButton}
            >
              {uploading ? (
                <ActivityIndicator size="large" color={COLORS.primary} />
              ) : onboardingData.profilePicUrl ? (
                <>
                  <Image
                    source={{ uri: onboardingData.profilePicUrl }}
                    style={styles.profileImage}
                  />
                  <View style={styles.editIconContainer}>
                    <Ionicons name="pencil" size={16} color="#FFFFFF" />
                  </View>
                </>
              ) : (
                <>
                  <Ionicons name="camera" size={48} color={COLORS.primary} />
                  <Text style={styles.addPhotoText}>Add Photo</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Bio Section */}
          <View style={styles.bioSection}>
            <Text style={styles.bioLabel}>Bio</Text>
            <CustomTextInput
              placeholder="Tell people about yourself..."
              value={onboardingData.bio}
              onChangeText={(text) => {
                if (text.length <= 150) {
                  updateOnboardingData('bio', text);
                  setBioError('');
                }
              }}
              multiline
              maxLength={150}
              error={bioError}
              style={styles.bioInput}
            />
            <Text style={styles.bioHelper}>
              Share your interests, hobbies, or what you're looking for
            </Text>
          </View>

          {/* Progress Dots */}
          <View style={styles.progressContainer}>
            <ProgressDots currentStep={1} totalSteps={4} />
          </View>

          {/* Next Button */}
          <CustomButton
            title={uploading ? "Uploading..." : "Next"}
            onPress={handleNext}
            disabled={uploading}
            style={styles.nextButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  progress: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  skip: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 40,
  },
  pictureSectionContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  picturePickerButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 8,
  },
  bioSection: {
    marginBottom: 40,
  },
  bioLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  bioInput: {
    minHeight: 100,
  },
  bioHelper: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  progressContainer: {
    marginBottom: 24,
  },
  nextButton: {
    marginBottom: 24,
  },
};

export default BasicInfoScreen;
