import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

const CustomTextInput = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  icon,
  maxLength,
  editable = true,
  onFocus,
  onBlur,
  multiline = false,
  style,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(!secureTextEntry);
  const [borderColorAnim] = useState(new Animated.Value(0));

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(borderColorAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: false,
    }).start();
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.timing(borderColorAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
    onBlur?.();
  };

  const borderColor = borderColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? COLORS.error : COLORS.border, COLORS.primary],
  });

  const characterCount = maxLength ? `${value?.length || 0}/${maxLength}` : null;

  return (
    <View style={{ marginBottom: 16 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: COLORS.background,
          borderWidth: 2,
          borderColor: error ? COLORS.error : isFocused ? COLORS.primary : COLORS.border,
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 8,
          minHeight: 48,
          justifyContent: 'center',
        }}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={isFocused ? COLORS.primary : COLORS.textSecondary}
            style={{ marginRight: 12 }}
          />
        )}

        <TextInput
          style={[
            {
              flex: 1,
              fontSize: 16,
              color: COLORS.text,
              padding: 0,
              margin: 0,
            },
            multiline && { minHeight: 100, textAlignVertical: 'top', paddingVertical: 8, paddingHorizontal: 0 },
            style,
          ]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          editable={editable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          multiline={multiline}
        />

        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={{ paddingHorizontal: 8 }}
          >
            <Ionicons
              name={showPassword ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}

        {maxLength && characterCount && !secureTextEntry && (
          <Text style={{ fontSize: 12, color: COLORS.textLight, marginLeft: 8 }}>
            {characterCount}
          </Text>
        )}
      </View>

      {error && (
        <Text style={{ color: COLORS.error, fontSize: 12, marginTop: 6, marginLeft: 4 }}>
          {error}
        </Text>
      )}
    </View>
  );
};

export default CustomTextInput;
