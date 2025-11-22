import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useOnboarding } from '../../context/OnboardingContext';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';
import ProgressDots from '../../components/ProgressDots';
import InterestChip from '../../components/InterestChip';

const INTERESTS = [
  { name: 'Music', emoji: '🎵' },
  { name: 'Sports', emoji: '⚽' },
  { name: 'Gaming', emoji: '🎮' },
  { name: 'Fitness', emoji: '💪' },
  { name: 'Travel', emoji: '✈️' },
  { name: 'Food & Drinks', emoji: '🍕' },
  { name: 'Tech', emoji: '💻' },
  { name: 'Arts & Crafts', emoji: '🎨' },
  { name: 'Nightlife', emoji: '🌙' },
  { name: 'Movies & TV', emoji: '🎬' },
  { name: 'Books', emoji: '📚' },
  { name: 'Fashion', emoji: '👗' },
  { name: 'Photography', emoji: '📸' },
  { name: 'Dancing', emoji: '💃' },
  { name: 'Nature & Outdoors', emoji: '🌳' },
  { name: 'Cooking', emoji: '👨‍🍳' },
  { name: 'Entrepreneurship', emoji: '💼' },
  { name: 'Volunteering', emoji: '🤝' },
  { name: 'Pets & Animals', emoji: '🐕' },
  { name: 'Wellness & Yoga', emoji: '🧘' },
  { name: 'Music Festivals', emoji: '🎪' },
  { name: 'House Parties', emoji: '🏠' },
  { name: 'Clubbing', emoji: '🎉' },
  { name: 'Braais & BBQ', emoji: '🔥' },
  { name: 'Live Music', emoji: '🎸' },
];

const InterestsScreen = ({ navigation }) => {
  const { onboardingData, updateOnboardingData, nextStep, skipStep, previousStep } = useOnboarding();
  const [selected, setSelected] = useState(onboardingData.interests);

  const toggleInterest = (interestName) => {
    setSelected(prev => {
      if (prev.includes(interestName)) {
        return prev.filter(i => i !== interestName);
      } else {
        return [...prev, interestName];
      }
    });
  };

  const handleNext = () => {
    if (selected.length < 3) {
      Alert.alert('Minimum interests', 'Please select at least 3 interests');
      return;
    }
    updateOnboardingData('interests', selected);
    navigation.navigate('AgeVerification');
  };

  const handlePrevious = () => {
    navigation.goBack();
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSkip = () => {
    navigation.navigate('AgeVerification');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="chevron-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.progress}>3 of 4</Text>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skip}>Skip</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>What are you into?</Text>
        <Text style={styles.description}>
          Select at least 3 interests to help us personalize your experience
        </Text>

        {selected.length > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{selected.length} selected</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Interests Grid */}
        <View style={styles.chipsContainer}>
          {INTERESTS.map((interest) => (
            <InterestChip
              key={interest.name}
              interest={interest}
              selected={selected.includes(interest.name)}
              onPress={() => toggleInterest(interest.name)}
            />
          ))}
        </View>

        {selected.length < 3 && (
          <Text style={styles.helperText}>Select at least 3 interests</Text>
        )}

        {/* Progress Dots */}
        <View style={styles.progressContainer}>
          <ProgressDots currentStep={3} totalSteps={4} />
        </View>

        {/* Next Button */}
        <CustomButton
          title="Next"
          onPress={handleNext}
          disabled={selected.length < 3}
          style={styles.button}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    fontSize: 24,
    color: COLORS.primary,
    fontWeight: '600',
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
    marginBottom: 16,
  },
  badge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    paddingBottom: 40,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginBottom: 24,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  progressContainer: {
    marginBottom: 24,
  },
  button: {
    marginBottom: 24,
  },
};

export default InterestsScreen;
