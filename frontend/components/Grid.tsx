// path: src/components/Grid.tsx

import React, { useMemo } from 'react';
import { Dimensions } from 'react-native';
// ✅ FIX: PaintStyle ko yahan import karna zaroori hai
import { Skia, Path, PaintStyle } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const GRID_SIZE = 50;
const GRID_COLOR = '#2A2A2A';

interface GridProps {
  offsetX: SharedValue<number>;
  offsetY: SharedValue<number>;
  scale: SharedValue<number>;
}

const Grid: React.FC<GridProps> = ({ offsetX, offsetY, scale }) => {
  const gridPath = useMemo(() => {
    const path = Skia.Path.Make();
    const VIRTUAL_CANVAS_SIZE = 5000;
    const centerOffset = VIRTUAL_CANVAS_SIZE / 2;

    // Vertical lines
    for (let i = -centerOffset; i < centerOffset; i += GRID_SIZE) {
      path.moveTo(i, -centerOffset);
      path.lineTo(i, centerOffset);
    }
    // Horizontal lines
    for (let i = -centerOffset; i < centerOffset; i += GRID_SIZE) {
      path.moveTo(-centerOffset, i);
      path.lineTo(centerOffset, i);
    }
    return path;
  }, []);

  // useMemo ka istemal karein taaki paint object baar-baar na bane
  const paint = useMemo(() => {
    const p = Skia.Paint();
    p.setColor(Skia.Color(GRID_COLOR));
    p.setStyle(PaintStyle.Stroke); // Ab ye line error nahi degi
    p.setStrokeWidth(1);
    return p;
  }, []);

  return <Path path={gridPath} paint={paint} />;
};

export default Grid;
