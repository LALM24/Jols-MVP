import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

const SocialButton = ({ provider, onPress, loading = false, disabled = false }) => {
  const [scaleAnim] = React.useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const isDisabled = disabled || loading;

  const getProviderStyles = () => {
    switch (provider) {
      case 'google':
        return {
          backgroundColor: COLORS.background,
          borderColor: COLORS.border,
          borderWidth: 1,
          textColor: '#000000',
          iconName: 'logo-google',
          label: 'Continue with Google',
        };
      case 'apple':
        return {
          backgroundColor: '#000000',
          borderColor: '#000000',
          borderWidth: 0,
          textColor: COLORS.background,
          iconName: 'logo-apple',
          label: 'Continue with Apple',
        };
      case 'phone':
        return {
          backgroundColor: COLORS.background,
          borderColor: COLORS.primary,
          borderWidth: 2,
          textColor: COLORS.primary,
          iconName: 'call',
          label: 'Continue with Phone',
        };
      default:
        return {};
    }
  };

  const styles = getProviderStyles();

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
      }}
    >
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.7}
        style={[
          styles_main.button,
          {
            backgroundColor: styles.backgroundColor,
            borderColor: styles.borderColor,
            borderWidth: styles.borderWidth,
            opacity: isDisabled ? 0.5 : 1,
          },
        ]}
      >
        <View style={styles_main.content}>
          {loading ? (
            <ActivityIndicator size="small" color={styles.textColor} style={{ marginRight: 12 }} />
          ) : (
            <Ionicons
              name={styles.iconName}
              size={20}
              color={styles.textColor}
              style={{ marginRight: 12 }}
            />
          )}

          <Text
            style={[
              styles_main.text,
              {
                color: styles.textColor,
              },
            ]}
          >
            {styles.label}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles_main = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SocialButton;
