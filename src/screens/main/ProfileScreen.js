import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';

const ProfileScreen = ({ navigation }) => {
  const { user, profileComplete, signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', onPress: () => {}, style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          await signOut();
        },
        style: 'destructive',
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Info */}
        <View style={styles.profileSection}>
          {/* Profile Picture Placeholder */}
          <View style={styles.profilePicture}>
            <Ionicons name="person" size={48} color={COLORS.textLight} />
          </View>

          {/* User Info */}
          <Text style={styles.username}>{user?.email?.split('@')[0] || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Profile Completion */}
        {!profileComplete && (
          <View style={styles.completionSection}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '30%' }]} />
            </View>
            <Text style={styles.completionText}>Profile 30% complete</Text>

            <CustomButton
              title="Complete Profile"
              onPress={() => {
                Alert.alert(
                  'Coming Soon',
                  'Profile setup wizard is coming in the next phase!',
                  [{ text: 'OK' }]
                );
              }}
              variant="primary"
              style={styles.completeButton}
            />
          </View>
        )}

        {/* Logout Section */}
        <View style={styles.logoutSection}>
          <CustomButton
            title="Logout"
            onPress={handleLogout}
            variant="outline"
            icon="log-out-outline"
          />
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
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  profilePicture: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  completionSection: {
    marginBottom: 40,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  completionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  completeButton: {
    marginBottom: 0,
  },
  logoutSection: {
    marginTop: 40,
  },
});

export default ProfileScreen;
