import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useOnboarding } from '../../context/OnboardingContext';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';
import ProgressDots from '../../components/ProgressDots';

const LocationScreen = ({ navigation }) => {
  const { updateOnboardingData, nextStep, skipStep, previousStep } = useOnboarding();
  const [loading, setLoading] = useState(false);

  const requestLocation = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location is needed to find Jols near you. Enable it in settings?',
          [
            { text: 'Skip', onPress: skipStep },
            {
              text: 'Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ]
        );
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 30000,
      });

      updateOnboardingData('location', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      updateOnboardingData('locationPermissionGranted', true);

      setLoading(false);
      navigation.navigate('Interests');
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Unable to get location. Please try again.');
    }
  };

  const handleSkipLocation = () => {
    navigation.navigate('Interests');
  };

  const handlePrevious = () => {
    navigation.goBack();
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="chevron-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.progress}>2 of 4</Text>
          <TouchableOpacity onPress={handleSkipLocation}>
            <Text style={styles.skip}>Skip</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Find Jols near you</Text>
        <Text style={styles.description}>
          We'll show you parties happening around you
        </Text>

        {/* Icon */}
        <View style={styles.iconContainer}>
          <Ionicons name="location" size={100} color={COLORS.primary} />
        </View>

        {/* Benefits */}
        <View style={styles.benefitsContainer}>
          <Text style={styles.benefitTitle}>Why we need your location:</Text>
          {[
            'Discover Jols happening nearby',
            'See how far parties are from you',
            'Connect with people in your area',
          ].map((benefit, index) => (
            <View key={index} style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.success} style={styles.checkIcon} />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        {/* Privacy Note */}
        <View style={styles.privacyBox}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} style={styles.infoIcon} />
          <Text style={styles.privacyText}>
            Your location is never shared publicly. Only you can see your exact location.
          </Text>
        </View>

        {/* Progress Dots */}
        <View style={styles.progressContainer}>
          <ProgressDots currentStep={2} totalSteps={4} />
        </View>

        {/* Buttons */}
        <CustomButton
          title={loading ? 'Getting location...' : 'Allow Location'}
          onPress={requestLocation}
          loading={loading}
          disabled={loading}
          icon="location-outline"
          style={styles.button}
        />

        <TouchableOpacity onPress={handleSkipLocation} style={styles.skipLink}>
          <Text style={styles.skipLinkText}>I'll do this later</Text>
        </TouchableOpacity>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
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
    marginBottom: 60,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  benefitsContainer: {
    marginBottom: 32,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkIcon: {
    marginRight: 12,
  },
  benefitText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 24,
    flex: 1,
  },
  privacyBox: {
    backgroundColor: '#F5F3FF',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 40,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  privacyText: {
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
  skipLink: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipLinkText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
};

export default LocationScreen;
