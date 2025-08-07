// path: src/screens/HomeScreen.tsx

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Text, Dimensions, Alert, ActivityIndicator } from 'react-native';
import {
  Canvas,
  Path,
  Skia,
  useCanvasRef,
  SkPath,
  PaintStyle,
  Image,
  SkImage,
  SkCanvas,
  Group,
} from '@shopify/react-native-skia';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import {
  useSharedValue,
  runOnJS,
  useDerivedValue,
} from 'react-native-reanimated';

// Sahi components import karein
import ColorPicker from '../components/ColorPicker';
import Button from '../components/Button';
import appStyles from '../styles/styles';

const screen = Dimensions.get('window');
const { width: screenWidth, height: screenHeight } = screen;

const CANVAS_WIDTH = screen.width * 3;
const CANVAS_HEIGHT = screen.height * 3;
const GRID_SIZE = 40;
const GRID_COLOR = '#2A2A2A';

const drawGrid = (canvas: SkCanvas) => {
  const paint = Skia.Paint();
  paint.setColor(Skia.Color(GRID_COLOR));
  paint.setStrokeWidth(1);
  paint.setAntiAlias(true);

  for (let i = 0; i < CANVAS_WIDTH; i += GRID_SIZE) {
    canvas.drawLine(i, 0, i, CANVAS_HEIGHT, paint);
  }
  for (let i = 0; i < CANVAS_HEIGHT; i += GRID_SIZE) {
    canvas.drawLine(0, i, CANVAS_WIDTH, i, paint);
  }
};

interface LatexData {
  expr: string;
  x: number;
  y: number;
}

const HomeScreen: React.FC = () => {
  const [color, setColor] = useState<string>('#FFFFFF');
  const [drawing, setDrawing] = useState<SkImage | null>(null);
  const [latexData, setLatexData] = useState<LatexData[]>([]);
  const [isPanMode, setIsPanMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const dictOfVars = useRef<Record<string, string | number>>({});
  const canvasRef = useCanvasRef();

  const currentPath = useSharedValue(Skia.Path.Make());
  const hasMoved = useSharedValue<boolean>(false);

  // Pan & Zoom
  const scale = useSharedValue(1);
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const lastScale = useSharedValue(1);
  const lastOffsetX = useSharedValue(0);
  const lastOffsetY = useSharedValue(0);

  // Sirf drawing ko clear karne ke liye function
  const clearDrawing = useCallback(() => {
    const surface = Skia.Surface.Make(CANVAS_WIDTH, CANVAS_HEIGHT);
    if (surface) {
      const canvas = surface.getCanvas();
      canvas.clear(Skia.Color('#111111'));
      drawGrid(canvas);
      const blankImage = surface.makeImageSnapshot();
      setDrawing(blankImage);
      surface.dispose();
    }
  }, []);

  const resetCanvas = useCallback(() => {
    const initialX = (screenWidth - CANVAS_WIDTH) / 2;
    const initialY = (screenHeight - CANVAS_HEIGHT) / 2;
    scale.value = 1;
    offsetX.value = initialX;
    offsetY.value = initialY;
    lastScale.value = 1;
    lastOffsetX.value = initialX;
    lastOffsetY.value = initialY;

    clearDrawing(); // Ab yeh clearDrawing ko call karega
    setLatexData([]);
    dictOfVars.current = {};
    currentPath.value = Skia.Path.Make();
  }, [scale, offsetX, offsetY, lastScale, lastOffsetX, lastOffsetY, clearDrawing]);

  useEffect(() => {
    resetCanvas();
  }, [resetCanvas]);

  const addPath = (newPath: SkPath, pathColor: string) => {
    if (!hasMoved.value) return;

    const surface = Skia.Surface.Make(CANVAS_WIDTH, CANVAS_HEIGHT);
    if (!surface) return;
    const canvas = surface.getCanvas();

    if (drawing) {
      canvas.drawImage(drawing, 0, 0);
    }

    const paint = Skia.Paint();
    paint.setColor(Skia.Color(pathColor));
    paint.setStyle(PaintStyle.Stroke);
    paint.setStrokeWidth(3 / scale.value);
    paint.setAntiAlias(true);

    canvas.drawPath(newPath, paint);
    const newImage = surface.makeImageSnapshot();
    setDrawing(newImage);
    surface.dispose();
  };

  const panGesture = Gesture.Pan()
    .minDistance(1)
    .onBegin((event) => {
      const canvasX = (event.x - offsetX.value) / scale.value;
      const canvasY = (event.y - offsetY.value) / scale.value;
      if (!isPanMode) {
        const newPath = Skia.Path.Make();
        newPath.moveTo(canvasX, canvasY);
        currentPath.value = newPath;
        hasMoved.value = false;
      }
    })
    .onUpdate((event) => {
      if (isPanMode) {
        offsetX.value = lastOffsetX.value + event.translationX;
        offsetY.value = lastOffsetY.value + event.translationY;
      } else {
        const canvasX = (event.x - offsetX.value) / scale.value;
        const canvasY = (event.y - offsetY.value) / scale.value;
        currentPath.value.lineTo(canvasX, canvasY);
        hasMoved.value = true;
      }
    })
    .onEnd(() => {
      if (isPanMode) {
        lastOffsetX.value = offsetX.value;
        lastOffsetY.value = offsetY.value;
      } else {
        runOnJS(addPath)(currentPath.value.copy(), color);
        currentPath.value = Skia.Path.Make();
      }
    });

  const pinchGesture = Gesture.Pinch()
    .onUpdate((event) => {
      scale.value = Math.max(0.5, Math.min(lastScale.value * event.scale, 3));
    })
    .onEnd(() => {
      lastScale.value = scale.value;
    });

  const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const animatedTransform = useDerivedValue(() => {
    return [
      { translateX: offsetX.value },
      { translateY: offsetY.value },
      { scale: scale.value },
    ];
  });

  const submitCanvas = async () => {
    setIsLoading(true);
    try {
      const image = canvasRef.current?.makeImageSnapshot();
      if (!image) {
        Alert.alert("Error", "Could not capture the drawing.");
        return;
      }

      const formData = new FormData();
      const base64 = image.encodeToBase64();
      formData.append('image', {
        uri: `data:image/png;base64,${base64}`,
        name: 'drawing.png',
        type: 'image/png',
      } as any);
      formData.append('dict_of_vars', JSON.stringify(dictOfVars.current));

      const response = await fetch('http://192.168.153.204:8000/calculate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      const results = await response.json();

      if (!Array.isArray(results)) {
        throw new Error("Invalid response format from server.");
      }
      
      const newLatexEntries: { expr: string }[] = [];
      results.forEach((res: any) => {
        if (!res || !res.expr) return;

        const isActualCalculation = /[+\-*/^]/.test(res.expr) && res.expr.includes("=");
        if (res.assign && !isActualCalculation) {
          dictOfVars.current[res.expr] = res.result;
          newLatexEntries.push({ expr: `${res.expr} = ${res.result}` });
        } else {
          const displayText = res.result !== undefined ? String(res.result) : "No result";
          newLatexEntries.push({ expr: displayText });
        }
      });
      
      setLatexData(prevData => {
          const updatedData = [...prevData];
          newLatexEntries.forEach((entry, index) => {
              updatedData.push({
                  expr: entry.expr,
                  x: 20, 
                  y: 100 + prevData.length * 30 + index * 30,
              });
          });
          return updatedData;
      });

      // --- NAYA FEATURE: RESULT DIKHANE KE BAAD DRAWING MITA DEIN ---
      clearDrawing();

    } catch (error) {
      console.error('Canvas submit karne mein error:', error);
      Alert.alert("Analysis Failed", `Could not get a result from the server. \nError: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        setIsLoading(false);
    }
  };
  
  const isTablet = screenWidth >= 768;

  return (
    <GestureHandlerRootView style={appStyles.container}>
      <GestureDetector gesture={composedGesture}>
        <Canvas style={appStyles.canvas} ref={canvasRef}>
          <Group transform={animatedTransform}>
            {drawing && (
              <Image
                image={drawing}
                x={0}
                y={0}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                fit="fill"
              />
            )}
            <Path
              path={currentPath}
              color={color}
              style="stroke"
              strokeWidth={3 / scale.value}
            />
          </Group>
        </Canvas>
      </GestureDetector>

      {isLoading && (
        <View style={appStyles.loadingOverlay}>
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text style={{color: 'white', marginTop: 10}}>Analyzing...</Text>
        </View>
      )}

      {latexData.map((data, idx) => (
        <Text key={idx} style={[appStyles.latexText, { left: data.x, top: data.y, fontSize: isTablet ? 18 : 14 }]}>
          {data.expr}
        </Text>
      ))}

      <ColorPicker selected={color} onChange={setColor} />

      <View style={appStyles.buttons}>
        <Button
          title={isPanMode ? 'Draw' : 'Pan'}
          onPress={() => setIsPanMode(!isPanMode)}
          variant="outline"
          size={isTablet ? 'lg' : 'default'}
        />
        <Button title="Reset" onPress={resetCanvas} variant="outline" size={isTablet ? 'lg' : 'default'} />
        <Button title="Run" onPress={submitCanvas} size={isTablet ? 'lg' : 'default'} />
      </View>
    </GestureHandlerRootView>
  );
};

export default HomeScreen;
