import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useEffect } from 'react';
import AuthProvider, { useAuth } from './src/context/AuthContext';
import AuthNavigator from './src/navigation/AuthNavigator';
import MainNavigator from './src/navigation/MainNavigator';
import OnboardingNavigator from './src/navigation/OnboardingNavigator';
import LoadingSpinner from './src/components/LoadingSpinner';

function RootNavigator() {
  const { user, loading, profileComplete } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen size="large" />;
  }

  if (!user) {
    return <AuthNavigator />;
  }

  if (user && !profileComplete) {
    return <OnboardingNavigator />;
  }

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
