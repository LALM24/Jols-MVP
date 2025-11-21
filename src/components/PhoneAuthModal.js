import React, { useRef, useState } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import CustomButton from './CustomButton';
import CustomTextInput from './CustomTextInput';
import LoadingSpinner from './LoadingSpinner';

const COUNTRY_CODES = [
  { code: '+27', label: 'South Africa', flag: '🇿🇦' },
  { code: '+1', label: 'United States', flag: '🇺🇸' },
  { code: '+44', label: 'United Kingdom', flag: '🇬🇧' },
  { code: '+234', label: 'Nigeria', flag: '🇳🇬' },
];

const PhoneAuthModal = ({ visible, onClose, onPhoneAuthComplete }) => {
  const [step, setStep] = useState(1);
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0].code);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);
  const [showCountryMenu, setShowCountryMenu] = useState(false);

  const otpInputs = useRef([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const formatPhoneNumber = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 10)}`;
  };

  const getFullPhoneNumber = () => {
    return `${countryCode}${phoneNumber.replace(/\D/g, '')}`;
  };

  const handleSendCode = async () => {
    setError('');

    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    if (phoneNumber.replace(/\D/g, '').length < 9) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    try {
      // Call the auth function passed from parent
      const fullPhone = getFullPhoneNumber();
      const result = await onPhoneAuthComplete({ phone: fullPhone, step: 'send' });

      if (result.error) {
        setError(result.error.message);
      } else {
        setStep(2);
        setOtp('');
        startResendCountdown();
      }
    } catch (err) {
      setError('Unable to send code. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setError('');

    if (otp.length !== 6) {
      setError('Please enter the 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const fullPhone = getFullPhoneNumber();
      const result = await onPhoneAuthComplete({ phone: fullPhone, otp, step: 'verify' });

      if (result.error) {
        setError(result.error.message);
        shakeAnimation();
        setOtp('');
      } else {
        // Success - parent will handle navigation
        closeModal();
      }
    } catch (err) {
      setError('Verification failed. Try again.');
      shakeAnimation();
    } finally {
      setLoading(false);
    }
  };

  const startResendCountdown = () => {
    setResendCountdown(30);
    const interval = setInterval(() => {
      setResendCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const shakeAnimation = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 100, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleOTPChange = (text, index) => {
    if (/^\d$/.test(text)) {
      const newOtp = otp.split('');
      newOtp[index] = text;
      setOtp(newOtp.join(''));

      // Auto-focus next input
      if (index < 5 && text) {
        otpInputs.current[index + 1]?.focus();
      }

      // Auto-submit when all digits entered
      if (newOtp.join('').length === 6) {
        handleVerifyOTP();
      }
    } else if (text === '' && index > 0) {
      const newOtp = otp.split('');
      newOtp[index] = '';
      setOtp(newOtp.join(''));
      otpInputs.current[index - 1]?.focus();
    }
  };

  const closeModal = () => {
    setStep(1);
    setPhoneNumber('');
    setOtp('');
    setError('');
    setResendCountdown(0);
    onClose();
  };

  const handleBackdropPress = () => {
    if (step === 1) {
      closeModal();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={closeModal}
    >
      <View style={styles.container}>
        {/* Backdrop */}
        {step === 1 && (
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={handleBackdropPress}
          />
        )}

        {/* Modal Content */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.modalContent}>
            {/* Close Button */}
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {step === 1 ? (
                // STEP 1: Phone Number
                <View style={styles.stepContainer}>
                  <Text style={styles.heading}>Enter your phone number</Text>
                  <Text style={styles.subtext}>We'll send you a verification code</Text>

                  {/* Country Code Selector */}
                  <View style={styles.countryRow}>
                    <TouchableOpacity
                      style={styles.countryButton}
                      onPress={() => setShowCountryMenu(!showCountryMenu)}
                    >
                      <Text style={styles.flagEmoji}>
                        {COUNTRY_CODES.find((c) => c.code === countryCode)?.flag}
                      </Text>
                      <Text style={styles.countryCode}>{countryCode}</Text>
                      <Ionicons
                        name="chevron-down"
                        size={20}
                        color={COLORS.textSecondary}
                      />
                    </TouchableOpacity>

                    {/* Phone Input */}
                    <TextInput
                      style={[
                        styles.phoneInput,
                        error && { borderColor: COLORS.error, borderWidth: 2 },
                      ]}
                      placeholder="82 123 4567"
                      placeholderTextColor={COLORS.textLight}
                      keyboardType="phone-pad"
                      value={phoneNumber}
                      onChangeText={(text) => {
                        setPhoneNumber(formatPhoneNumber(text));
                        setError('');
                      }}
                      editable={!loading}
                    />
                  </View>

                  {/* Country Menu */}
                  {showCountryMenu && (
                    <View style={styles.countryMenu}>
                      {COUNTRY_CODES.map((country) => (
                        <TouchableOpacity
                          key={country.code}
                          style={styles.countryMenuItem}
                          onPress={() => {
                            setCountryCode(country.code);
                            setShowCountryMenu(false);
                          }}
                        >
                          <Text style={styles.flagEmoji}>{country.flag}</Text>
                          <View>
                            <Text style={styles.countryLabel}>{country.label}</Text>
                            <Text style={styles.countryCode}>{country.code}</Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {error && (
                    <Text style={styles.errorText}>{error}</Text>
                  )}

                  <CustomButton
                    title="Send Code"
                    onPress={handleSendCode}
                    loading={loading}
                    disabled={!phoneNumber.trim()}
                    style={styles.button}
                  />
                </View>
              ) : (
                // STEP 2: OTP Verification
                <Animated.View
                  style={[
                    styles.stepContainer,
                    {
                      transform: [{ translateX: shakeAnim }],
                    },
                  ]}
                >
                  <Text style={styles.heading}>Enter verification code</Text>
                  <Text style={styles.subtext}>Sent to {getFullPhoneNumber()}</Text>

                  {/* Change Number Link */}
                  <TouchableOpacity
                    onPress={() => {
                      setStep(1);
                      setOtp('');
                      setError('');
                    }}
                  >
                    <Text style={styles.changeLink}>Change number</Text>
                  </TouchableOpacity>

                  {/* OTP Input Boxes */}
                  <View style={styles.otpContainer}>
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <TextInput
                        key={index}
                        ref={(el) => (otpInputs.current[index] = el)}
                        style={[
                          styles.otpBox,
                          otp[index] && { backgroundColor: '#F3E8FF' },
                        ]}
                        placeholder="•"
                        placeholderTextColor={COLORS.textLight}
                        keyboardType="number-pad"
                        maxLength={1}
                        value={otp[index] || ''}
                        onChangeText={(text) => handleOTPChange(text, index)}
                        editable={!loading}
                      />
                    ))}
                  </View>

                  {error && (
                    <Text style={styles.errorText}>{error}</Text>
                  )}

                  {/* Resend Code */}
                  <View style={styles.resendContainer}>
                    {resendCountdown > 0 ? (
                      <Text style={styles.resendText}>
                        Resend in {resendCountdown}s
                      </Text>
                    ) : (
                      <TouchableOpacity onPress={handleSendCode}>
                        <Text style={styles.resendLink}>Didn't receive code? Resend</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {loading && (
                    <View style={styles.verifyingLoader}>
                      <LoadingSpinner size="small" />
                      <Text style={styles.verifyingText}>Verifying...</Text>
                    </View>
                  )}
                </Animated.View>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.overlay,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 32,
    maxHeight: '90%',
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    padding: 8,
  },
  stepContainer: {
    paddingVertical: 24,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 56,
    gap: 8,
  },
  flagEmoji: {
    fontSize: 20,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  countryMenu: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  countryMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  countryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  phoneInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    minHeight: 56,
  },
  button: {
    marginTop: 24,
  },
  changeLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 32,
    gap: 8,
  },
  otpBox: {
    flex: 1,
    width: 48,
    height: 48,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  resendText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  resendLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  verifyingLoader: {
    alignItems: 'center',
    marginTop: 32,
  },
  verifyingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 12,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 8,
    marginBottom: 16,
    textAlign: 'center',
  },
});

export default PhoneAuthModal;
