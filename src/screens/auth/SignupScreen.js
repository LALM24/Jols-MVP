import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';
import { COLORS } from '../../constants/colors';
import CustomTextInput from '../../components/CustomTextInput';
import CustomButton from '../../components/CustomButton';
import SocialButton from '../../components/SocialButton';
import PhoneAuthModal from '../../components/PhoneAuthModal';
import ErrorMessage from '../../components/ErrorMessage';

const SignupScreen = ({ navigation }) => {
  const { signUp, signInWithGoogle, signInWithApple, initiatePhoneAuth } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [usernameStatus, setUsernameStatus] = useState(null); // null, 'checking', 'available', 'taken'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phoneAuthModalVisible, setPhoneAuthModalVisible] = useState(false);
  const usernameCheckTimeout = useRef(null);

  const validateUsername = async (user) => {
    if (user.length < 3) {
      setUsernameStatus(null);
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(user)) {
      setUsernameStatus(null);
      return;
    }

    setUsernameStatus('checking');

    // Debounce the check
    if (usernameCheckTimeout.current) {
      clearTimeout(usernameCheckTimeout.current);
    }

    usernameCheckTimeout.current = setTimeout(async () => {
      try {
        const { data, error: dbError } = await supabase
          .from('users')
          .select('username')
          .eq('username', user)
          .single();

        if (dbError && dbError.code === 'PGRST116') {
          // No results - username is available
          setUsernameStatus('available');
        } else if (data) {
          // Username exists - taken
          setUsernameStatus('taken');
        }
      } catch (err) {
        console.error('Username check error:', err);
      }
    }, 500);
  };

  const getPasswordStrength = () => {
    if (!password) return null;
    if (password.length < 8) return 'weak';
    if (password.length < 12) return 'medium';
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) return 'strong';
    return 'medium';
  };

  const validateForm = () => {
    const newErrors = {};

    // Username
    if (!username.trim()) {
      newErrors.username = 'Please enter a username';
    } else if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      newErrors.username = 'Username must be 3-30 characters (letters, numbers, underscores only)';
    } else if (usernameStatus === 'taken') {
      newErrors.username = 'This username is already taken';
    } else if (usernameStatus !== 'available') {
      newErrors.username = 'Please verify username availability';
    }

    // Email
    if (!email.trim()) {
      newErrors.email = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password
    if (!password) {
      newErrors.password = 'Please enter a password';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    // Confirm Password
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    const { data, error: authError } = await signUp(email, password, username);

    if (authError) {
      setError(authError.message);
    }

    setLoading(false);
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError('');

    const { data, error: authError } = await signInWithGoogle();

    if (authError) {
      setError(authError.message);
    }

    setLoading(false);
  };

  const handleAppleSignUp = async () => {
    setLoading(true);
    setError('');

    const { data, error: authError } = await signInWithApple();

    if (authError) {
      setError(authError.message);
    }

    setLoading(false);
  };

  const handlePhoneAuth = async (phoneData) => {
    const { phone, otp, step } = phoneData;
    const { verifyPhoneOTP } = useAuth();

    if (step === 'send') {
      return await initiatePhoneAuth(phone);
    } else if (step === 'verify') {
      return await verifyPhoneOTP(phone, otp);
    }
  };

  const passwordStrength = getPasswordStrength();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingVertical: 24,
          }}
        >
          {/* Header */}
          <View style={{ alignItems: 'center', marginTop: 40, marginBottom: 20 }}>
            <Text style={{ fontSize: 48, fontWeight: '700', color: COLORS.primary }}>
              Jols
            </Text>
            <Text
              style={{
                fontSize: 16,
                color: COLORS.textSecondary,
                marginTop: 8,
              }}
            >
              Join the party
            </Text>
          </View>

          {/* Social Signup */}
          <View style={{ marginTop: 40, gap: 12 }}>
            {Platform.OS === 'ios' && (
              <SocialButton
                provider="apple"
                onPress={handleAppleSignUp}
                loading={loading}
              />
            )}
            <SocialButton
              provider="google"
              onPress={handleGoogleSignUp}
              loading={loading}
            />
            <SocialButton
              provider="phone"
              onPress={() => setPhoneAuthModalVisible(true)}
              loading={loading}
            />
          </View>

          {/* Divider */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 32 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
            <Text style={{ marginHorizontal: 16, color: COLORS.textSecondary, fontSize: 14 }}>
              or sign up with email
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
          </View>

          {/* Username Input with Status */}
          <View style={{ marginBottom: 16 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.background,
                borderWidth: 2,
                borderColor: errors.username ? COLORS.error : COLORS.border,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                minHeight: 56,
              }}
            >
              <Ionicons
                name="person-outline"
                size={20}
                color={COLORS.textSecondary}
                style={{ marginRight: 12 }}
              />

              <TextInput
                style={{
                  flex: 1,
                  fontSize: 16,
                  color: COLORS.text,
                  paddingVertical: 4,
                }}
                placeholder="Username"
                placeholderTextColor={COLORS.textLight}
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  setErrors({ ...errors, username: '' });
                  validateUsername(text);
                }}
                autoCapitalize="none"
                maxLength={30}
                editable={!loading}
              />

              {usernameStatus === 'checking' && (
                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginLeft: 8 }} />
              )}
              {usernameStatus === 'available' && (
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} style={{ marginLeft: 8 }} />
              )}
              {usernameStatus === 'taken' && (
                <Ionicons name="close-circle" size={20} color={COLORS.error} style={{ marginLeft: 8 }} />
              )}
            </View>

            {errors.username && (
              <Text style={{ color: COLORS.error, fontSize: 12, marginTop: 6, marginLeft: 4 }}>
                {errors.username}
              </Text>
            )}
          </View>

          {/* Email Input */}
          <CustomTextInput
            placeholder="Email address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setErrors({ ...errors, email: '' });
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            icon="mail-outline"
            error={errors.email}
            editable={!loading}
          />

          {/* Password Input with Strength */}
          <View style={{ marginBottom: 16 }}>
            <CustomTextInput
              placeholder="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setErrors({ ...errors, password: '' });
              }}
              secureTextEntry={true}
              icon="lock-closed-outline"
              error={errors.password}
              editable={!loading}
            />

            {password && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <View
                  style={{
                    flex: 1,
                    height: 4,
                    backgroundColor:
                      passwordStrength === 'weak'
                        ? COLORS.error
                        : passwordStrength === 'medium'
                        ? COLORS.warning
                        : COLORS.success,
                    borderRadius: 2,
                  }}
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color:
                      passwordStrength === 'weak'
                        ? COLORS.error
                        : passwordStrength === 'medium'
                        ? COLORS.warning
                        : COLORS.success,
                  }}
                >
                  {passwordStrength === 'weak' && 'Weak'}
                  {passwordStrength === 'medium' && 'Medium'}
                  {passwordStrength === 'strong' && 'Strong'}
                </Text>
              </View>
            )}
          </View>

          {/* Confirm Password Input */}
          <CustomTextInput
            placeholder="Confirm password"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setErrors({ ...errors, confirmPassword: '' });
            }}
            secureTextEntry={true}
            icon="lock-closed-outline"
            error={errors.confirmPassword}
            editable={!loading}
          />

          {/* Create Account Button */}
          <CustomButton
            title="Create Account"
            onPress={handleSignup}
            loading={loading}
            disabled={loading || !username || !email || !password || !confirmPassword}
            style={{ marginTop: 8 }}
          />

          {/* Login Link */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              marginTop: 32,
            }}
          >
            <Text style={{ color: COLORS.textSecondary, fontSize: 14 }}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={{ color: COLORS.primary, fontSize: 14, fontWeight: '700' }}>
                Login
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Error Message */}
      <ErrorMessage message={error} visible={!!error} />

      {/* Phone Auth Modal */}
      <PhoneAuthModal
        visible={phoneAuthModalVisible}
        onClose={() => setPhoneAuthModalVisible(false)}
        onPhoneAuthComplete={handlePhoneAuth}
      />
    </SafeAreaView>
  );
};

export default SignupScreen;
