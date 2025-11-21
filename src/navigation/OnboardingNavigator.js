import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingProvider } from '../context/OnboardingContext';
import BasicInfoScreen from '../screens/onboarding/BasicInfoScreen';
import LocationScreen from '../screens/onboarding/LocationScreen';
import InterestsScreen from '../screens/onboarding/InterestsScreen';
import AgeVerificationScreen from '../screens/onboarding/AgeVerificationScreen';

const Stack = createNativeStackNavigator();

function OnboardingStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
        cardStyle: { backgroundColor: '#FFFFFF' },
      }}
      initialRouteName="BasicInfo"
    >
      <Stack.Screen
        name="BasicInfo"
        component={BasicInfoScreen}
        options={{
          animationTypeForReplace: 'pop',
        }}
      />
      <Stack.Screen
        name="Location"
        component={LocationScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="Interests"
        component={InterestsScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="AgeVerification"
        component={AgeVerificationScreen}
        options={{
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default function OnboardingNavigator() {
  return (
    <OnboardingProvider>
      <OnboardingStack />
    </OnboardingProvider>
  );
}
