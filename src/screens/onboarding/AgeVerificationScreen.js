import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useOnboarding } from '../../context/OnboardingContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';
import ProgressDots from '../../components/ProgressDots';

const AgeVerificationScreen = ({ navigation }) => {
  const { onboardingData, updateOnboardingData, saveOnboardingData } = useOnboarding();
  const { user, refreshProfileStatus, markAgeVerified } = useAuth();
  const [age, setAge] = useState('');
  const [saving, setSaving] = useState(false);

  console.log('AgeVerificationScreen rendered, age state:', age, 'type:', typeof age);

  const ageNum = age && age.length > 0 ? parseInt(age, 10) : NaN;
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

    const { success, error } = await saveOnboardingData(ageNum);
    console.log('Save onboarding data result:', { success, error });

    if (success) {
      setSaving(false);
      console.log('Onboarding data saved, marking age as verified...');

      // Mark age as verified - this will trigger navigation to main app
      markAgeVerified();
      console.log('Age marked as verified');

      // Show success message
      Alert.alert('Welcome!', 'You can now access the full app! 🎉', [
        {
          text: 'Let\'s go!',
          onPress: () => {
            console.log('User acknowledged success');
            // Navigation will automatically change when ageVerified updates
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
        scrollEnabled={true}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} activeOpacity={0.7}>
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

          {/* Age Display and Controls */}
          <View style={styles.ageControlsContainer}>
            <TouchableOpacity
              style={styles.ageButton}
              onPress={() => {
                const newAge = Math.max(1, parseInt(age || '18') - 1);
                setAge(newAge.toString());
              }}
            >
              <Text style={styles.ageButtonText}>−</Text>
            </TouchableOpacity>

            <View style={styles.ageDisplayContainer}>
              <Text style={styles.ageDisplayText}>{age || '18'}</Text>
            </View>

            <TouchableOpacity
              style={styles.ageButton}
              onPress={() => {
                const newAge = Math.min(120, parseInt(age || '18') + 1);
                setAge(newAge.toString());
              }}
            >
              <Text style={styles.ageButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Optional: Fallback text input hidden behind (try if needed) */}
          <TextInput
            ref={input => {
              // Keep reference but don't focus by default
            }}
            placeholder="18"
            keyboardType="number-pad"
            maxLength={3}
            value={age}
            onChangeText={setAge}
            style={styles.hiddenAgeInput}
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
          <View style={styles.legalTextContainer}>
            <Text style={styles.legalText}>
              Jols is for adults 18+. By continuing, you confirm you meet the age
              requirement.
            </Text>
          </View>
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
  ageControlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 16,
  },
  ageButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ageButtonText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  ageDisplayContainer: {
    width: 90,
    height: 70,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ageDisplayText: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.text,
  },
  hiddenAgeInput: {
    display: 'none',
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
    alignItems: 'flex-start',
    width: '100%',
  },
  shieldIcon: {
    marginRight: 12,
    marginTop: 2,
    flexShrink: 0,
  },
  legalTextContainer: {
    flex: 1,
    width: 0,
  },
  legalText: {
    fontSize: 12,
    color: COLORS.textSecondary,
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
