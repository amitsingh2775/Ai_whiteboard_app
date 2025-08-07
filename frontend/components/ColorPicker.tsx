import React from 'react';
import { View, TouchableOpacity, Dimensions, StyleProp, ViewStyle } from 'react-native';
import { SWATCHES } from '../constants/swatches';
import styles from '../styles/styles';

const screen = Dimensions.get('window');

interface ColorPickerProps {
  selected: string;
  onChange: (color: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ selected, onChange }) => {
  const isTablet = screen.width >= 768;
  return (
    <View style={styles.colorPicker}>
      {SWATCHES.map((swatch) => (
        <TouchableOpacity
          key={swatch}
          style={[
            styles.swatch,
            {
              backgroundColor: swatch,
              borderWidth: selected === swatch ? 2 : 0,
              width: isTablet ? 40 : 30,
              height: isTablet ? 40 : 30,
              borderRadius: isTablet ? 20 : 15,
            },
          ]}
          onPress={() => onChange(swatch)}
        />
      ))}
    </View>
  );
};

export default ColorPicker;