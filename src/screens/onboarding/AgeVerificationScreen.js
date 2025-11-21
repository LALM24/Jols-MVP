import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useOnboarding } from '../../context/OnboardingContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';
import ProgressDots from '../../components/ProgressDots';

const AgeVerificationScreen = ({ navigation }) => {
  const { onboardingData, updateOnboardingData, saveOnboardingData } = useOnboarding();
  const { user, refreshProfileStatus } = useAuth();
  const [age, setAge] = useState(onboardingData.age?.toString() || '');
  const [saving, setSaving] = useState(false);

  const ageNum = parseInt(age, 10);
  const isValidAge = !isNaN(ageNum) && ageNum >= 18 && ageNum <= 120;

  const handleComplete = async () => {
    if (!isValidAge) {
      Alert.alert('Age Requirement', 'You must be 18 or older to use Jols');
      return;
    }

    console.log('Starting age verification completion...');
    setSaving(true);
    updateOnboardingData('age', ageNum);
    console.log('Age data updated:', ageNum);

    const { success, error } = await saveOnboardingData();
    console.log('Save onboarding data result:', { success, error });

    if (success) {
      setSaving(false);
      console.log('Onboarding saved successfully, refreshing profile status...');

      // Refresh profile status to trigger navigation to main app
      await refreshProfileStatus();
      console.log('Profile status refreshed');

      Alert.alert('Success', 'Profile complete! 🎉', [
        {
          text: 'OK',
          onPress: () => {
            console.log('User pressed OK on success alert');
            // Profile completion status has been refreshed
            // App.js will now detect profileComplete = true
            // and automatically render MainNavigator
          },
        },
      ]);
    } else {
      setSaving(false);
      console.error('Failed to save onboarding data:', error);
      Alert.alert('Error', error || 'Failed to save profile. Please try again.');
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="chevron-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.progress}>4 of 4</Text>
          <View style={{ width: 30 }} />
        </View>

        <Text style={styles.title}>Almost done!</Text>
        <Text style={styles.description}>
          We need to verify you're 18 or older
        </Text>

        {/* Icon */}
        <View style={styles.iconContainer}>
          <Ionicons name="calendar" size={64} color={COLORS.primary} />
        </View>

        {/* Age Input */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Your age</Text>
          <TextInput
            style={styles.ageInput}
            placeholder="18"
            placeholderTextColor={COLORS.textLight}
            keyboardType="numeric"
            maxLength={3}
            value={age}
            onChangeText={setAge}
            editable={true}
          />

          {/* Validation Message */}
          {age && (
            <Text
              style={[
                styles.validationText,
                { color: isValidAge ? COLORS.success : COLORS.error },
              ]}
            >
              {isValidAge ? '✓ Great! You\'re all set' : '✗ You must be 18 or older'}
            </Text>
          )}
        </View>

        {/* Legal Notice */}
        <View style={styles.legalBox}>
          <Ionicons
            name="shield-checkmark-outline"
            size={24}
            color={COLORS.primary}
            style={styles.shieldIcon}
          />
          <Text style={styles.legalText}>
            Jols is for adults 18+. By continuing, you confirm you meet the age
            requirement.
          </Text>
        </View>

        {/* Progress Dots */}
        <View style={styles.progressContainer}>
          <ProgressDots currentStep={4} totalSteps={4} />
        </View>

        {/* Complete Button */}
        <CustomButton
          title={saving ? 'Completing...' : 'Complete Setup'}
          onPress={handleComplete}
          disabled={!isValidAge || saving}
          loading={saving}
          style={styles.button}
        />

        <Text style={styles.finalText}>This is your last step</Text>
      </ScrollView>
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
    paddingBottom: 40,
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 60,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  inputSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  ageInput: {
    width: 100,
    height: 70,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    fontSize: 48,
    fontWeight: '700',
    textAlign: 'center',
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  validationText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  legalBox: {
    backgroundColor: COLORS.backgroundSecondary,
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 40,
  },
  shieldIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  legalText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  progressContainer: {
    marginBottom: 24,
  },
  button: {
    marginBottom: 16,
  },
  finalText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
};

export default AgeVerificationScreen;
