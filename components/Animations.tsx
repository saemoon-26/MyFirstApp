import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const RotatingDashedBorder = () => {
  const offset = useSharedValue(0);

  React.useEffect(() => {
    offset.value = withRepeat(
      withTiming(100, { duration: 2000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    borderStyle: 'dashed',
    transform: [{ translateX: offset.value % 10 }]
  }));

  return (
    <Animated.View style={[styles.rotatingDashedBorder, animatedStyle]} />
  );
};

const styles = StyleSheet.create({
  rotatingDashedBorder: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderColor: "#007bff",
    borderStyle: "dashed",
    borderRadius: 8,
  },
});
