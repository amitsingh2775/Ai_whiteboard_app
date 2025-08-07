import React from 'react';
import { View, StyleSheet } from 'react-native';
import Draggable from 'react-native-draggable';
import Katex from 'react-native-katex';

interface Props {
  expression: string;
  x: number;
  y: number;
}

const LatexBubble: React.FC<Props> = ({ expression, x, y }) => {
  return (
    <Draggable x={x} y={y}>
      <View style={styles.bubble}>
        <Katex expression={`\\color{white}{\\LARGE{${expression}}}`} style={{ width: 200 }} />
      </View>
    </Draggable>
  );
};

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
    borderRadius: 8,
  },
});

export default LatexBubble;
