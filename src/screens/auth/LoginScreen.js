import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import CustomTextInput from '../../components/CustomTextInput';
import CustomButton from '../../components/CustomButton';
import SocialButton from '../../components/SocialButton';
import PhoneAuthModal from '../../components/PhoneAuthModal';
import ErrorMessage from '../../components/ErrorMessage';

const LoginScreen = ({ navigation }) => {
  const { signIn, signInWithGoogle, signInWithApple, initiatePhoneAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [phoneAuthModalVisible, setPhoneAuthModalVisible] = useState(false);
  const emailInputRef = useRef();

  useEffect(() => {
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 300);
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Please enter your password';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    const { data, error: authError } = await signIn(email, password);

    if (authError) {
      setError(authError.message);
    }

    setLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    const { data, error: authError } = await signInWithGoogle();

    if (authError) {
      setError(authError.message);
    }

    setLoading(false);
  };

  const handleAppleSignIn = async () => {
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
                textAlign: 'center',
              }}
            >
              Find parties. Connect with people.
            </Text>
          </View>

          {/* Social Login */}
          <View style={{ marginTop: 40, gap: 12 }}>
            {Platform.OS === 'ios' && (
              <SocialButton
                provider="apple"
                onPress={handleAppleSignIn}
                loading={loading}
              />
            )}
            <SocialButton
              provider="google"
              onPress={handleGoogleSignIn}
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
              or
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
          </View>

          {/* Email/Password Form */}
          <CustomTextInput
            ref={emailInputRef}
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

          {/* Forgot Password */}
          <TouchableOpacity style={{ alignSelf: 'flex-end', marginBottom: 24 }}>
            <Text style={{ color: COLORS.primary, fontSize: 14, fontWeight: '500' }}>
              Forgot password?
            </Text>
          </TouchableOpacity>

          {/* Login Button */}
          <CustomButton
            title="Login"
            onPress={handleLogin}
            loading={loading}
            disabled={loading || !email || !password}
          />

          {/* Sign Up Link */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              marginTop: 32,
            }}
          >
            <Text style={{ color: COLORS.textSecondary, fontSize: 14 }}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={{ color: COLORS.primary, fontSize: 14, fontWeight: '700' }}>
                Sign up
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

export default LoginScreen;
