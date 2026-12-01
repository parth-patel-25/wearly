import { useEffect } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useCSSVariable, useUniwind } from "uniwind";

/**
 * The product's switch.
 *
 * The platform `Switch` snaps between states, which is the one control on the
 * settings screen that felt mechanical. This one animates the fill and the
 * thumb on the UI thread: the thumb travels `TRAVEL` px in the same 180ms the
 * fill fades in, so the motion is one gesture rather than two effects.
 *
 * The on-state is a separate layer fading over the off-state track instead of
 * an interpolated colour. That keeps the animation independent of how a theme
 * expresses its colours (the tokens are `oklch`), and opacity + transform are
 * both cheap enough to hold 60fps on the UI thread.
 */

const TRACK = "h-8 w-13 rounded-pill p-1 overflow-hidden";
const THUMB = "size-6 rounded-pill";
/** 52px track − 2×4px inset − 24px thumb. Mirrors the classes above. */
const TRAVEL = 20;

export interface SwitchProps {
  disabled?: boolean;
  /** Accessible name. The surrounding row usually supplies the visible label. */
  label?: string;
  onValueChange: (value: boolean) => void;
  value: boolean;
}

export function Switch({
  disabled = false,
  label,
  onValueChange,
  value,
}: SwitchProps) {
  const { theme } = useUniwind();
  const trackOn = String(useCSSVariable("--wearly-primary") ?? "");
  const trackOff = String(useCSSVariable("--wearly-border") ?? "");
  const thumb = String(
    useCSSVariable(
      theme === "dark" ? "--wearly-card-foreground" : "--wearly-card"
    ) ?? ""
  );
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    const next = value ? 1 : 0;
    progress.value =
      reduceMotion === true
        ? next
        : withTiming(next, {
            duration: 180,
            easing: Easing.out(Easing.cubic),
          });
  }, [progress, reduceMotion, value]);

  const fillStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * TRAVEL }],
  }));

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      className={`${TRACK} ${disabled ? "opacity-50" : ""}`}
      disabled={disabled}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={{ backgroundColor: trackOff }}
    >
      <Animated.View
        className="absolute inset-0 rounded-pill"
        style={[{ backgroundColor: trackOn }, fillStyle]}
      />
      <Animated.View
        className={THUMB}
        style={[{ backgroundColor: thumb }, thumbStyle]}
      />
    </Pressable>
  );
}
