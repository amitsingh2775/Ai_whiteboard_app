import React from 'react';
import { TouchableOpacity, Text, Dimensions, StyleProp, ViewStyle, TextStyle } from 'react-native';

const screen = Dimensions.get('window');

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'default' | 'outline' | 'destructive';
  size?: 'default' | 'sm' | 'lg';
}

const Button: React.FC<ButtonProps> = ({ title, onPress, variant = 'default', size = 'default' }) => {
  const isTablet = screen.width >= 768;

  const baseStyle: StyleProp<ViewStyle> = {
    paddingVertical: isTablet ? (size === 'sm' ? 10 : size === 'lg' ? 16 : 12) : (size === 'sm' ? 8 : size === 'lg' ? 14 : 10),
    paddingHorizontal: isTablet ? (size === 'sm' ? 16 : size === 'lg' ? 32 : 24) : (size === 'sm' ? 12 : size === 'lg' ? 24 : 16),
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: variant === 'destructive' ? '#dc2626' : variant === 'outline' ? 'transparent' : '#3b82f6',
    borderWidth: variant === 'outline' ? 1 : 0,
    borderColor: variant === 'outline' ? '#d1d5db' : 'transparent',
  };

  const textStyle: StyleProp<TextStyle> = {
    color: variant === 'outline' ? '#374151' : '#ffffff',
    fontSize: isTablet ? (size === 'sm' ? 16 : size === 'lg' ? 20 : 18) : (size === 'sm' ? 14 : size === 'lg' ? 18 : 16),
    fontWeight: '500',
  };

  return (
    <TouchableOpacity style={baseStyle} onPress={onPress}>
      <Text style={textStyle}>{title}</Text>
    </TouchableOpacity>
  );
};

export default Button;