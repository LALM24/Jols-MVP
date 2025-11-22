import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  BackHandler,
  useFocusEffect,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';

const ProfileSetupPromptScreen = ({ navigation }) => {
  // Prevent back navigation
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => true;
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );

  const handleSetupNow = () => {
    // Will navigate to OnboardingNavigator in Phase 4
    navigation.navigate('Main');
  };

  const handleLater = () => {
    navigation.navigate('Main');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Content Container - Centered */}
        <View style={styles.contentContainer}>
          {/* Icon */}
          <Ionicons
            name="person-circle-outline"
            size={80}
            color={COLORS.primary}
            style={styles.icon}
          />

          {/* Heading */}
          <Text style={styles.heading}>Set up your profile</Text>

          {/* Description */}
          <Text style={styles.description}>
            Complete your profile to get personalized Jol recommendations and connect with people.
          </Text>

          {/* Benefits List */}
          <View style={styles.benefitsList}>
            {[
              'Add profile picture',
              'Share your bio and interests',
              'Enable location for nearby Jols',
              'Connect with friends',
            ].map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={COLORS.success}
                  style={styles.benefitIcon}
                />
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <CustomButton
              title="Set Up Now"
              onPress={handleSetupNow}
              variant="primary"
            />

            <CustomButton
              title="I'll Do This Later"
              onPress={handleLater}
              variant="outline"
              style={styles.laterButton}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 32,
  },
  contentContainer: {
    alignItems: 'center',
  },
  icon: {
    marginBottom: 24,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    maxWidth: 300,
  },
  benefitsList: {
    marginBottom: 40,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitIcon: {
    marginRight: 12,
  },
  benefitText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  buttonsContainer: {
    width: '100%',
    gap: 12,
  },
  laterButton: {
    marginTop: 4,
  },
});

export default ProfileSetupPromptScreen;
