import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useEffect } from 'react';
import AuthProvider, { useAuth } from './src/context/AuthContext';
import AuthNavigator from './src/navigation/AuthNavigator';
import MainNavigator from './src/navigation/MainNavigator';
import OnboardingNavigator from './src/navigation/OnboardingNavigator';
import LoadingSpinner from './src/components/LoadingSpinner';

function RootNavigator() {
  const { user, loading, ageVerified } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen size="large" />;
  }

  if (!user) {
    return <AuthNavigator />;
  }

  // Show onboarding until age is verified (proves they're 18+)
  if (user && !ageVerified) {
    return <OnboardingNavigator />;
  }

  // Once age verified, user can access main app
  // They can continue completing their profile later
  return <MainNavigator />;
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
        <StatusBar style="auto" />
      </NavigationContainer>
    </AuthProvider>
  );
}
