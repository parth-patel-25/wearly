import { DURATION, EASE_OUT, SPRING } from "@wearly/design-tokens/motion";
import { useEffect, useRef } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Icon } from "./icon";
import { Text } from "./text";
import type { Tone } from "./tone";

/**
 * The calendar's two small pieces of chrome, kept out of `calendar.tsx` so the
 * grid logic there is not buried under a day button and an arrow button.
 *
 * A cell is a 44px-plus target with a 40px visual disc, so the touch area is
 * larger than the thing you aim at. Unavailable days get a muted disc and a
 * struck-through label, so they are never distinguished by colour alone.
 * Blocked days stay pressable so the host can explain the conflict; only past
 * days are truly disabled.
 *
 * Selecting a day plays a small UI-thread scale pop (using the design system's
 * spring tokens) so the two days of a rental window feel like one gesture
 * rather than two hard state flips. Reduced motion keeps the state change and
 * drops the movement.
 */

const CELL_WIDTH = "w-[14.28%]";
const DISC_SELECTED = "bg-primary";
const DISC_IN_RANGE = "bg-primary/15";
const DISC_DEFAULT = "bg-accent";
const DISC_UNAVAILABLE = "bg-muted";
const SELECTED_TEXT: Tone = "primary-foreground";
const IN_RANGE_TEXT: Tone = "primary";
const EASE = Easing.bezier(...EASE_OUT);

export interface DayCellProps {
  blocked: boolean;
  inRange: boolean;
  isEnd: boolean;
  isPast: boolean;
  isStart: boolean;
  label: string;
  onPress: (key: string) => void;
}

export function DayCell({
  blocked,
  inRange,
  isEnd,
  isPast,
  isStart,
  label,
  onPress,
}: DayCellProps) {
  const selected = isStart || isEnd;
  const active = selected || inRange;
  const unavailable = blocked || isPast;
  const day = Number(label.slice(-2));
  const baseTone: Tone = unavailable ? "muted-foreground" : "foreground";
  let tone: Tone = baseTone;
  if (inRange) {
    tone = IN_RANGE_TEXT;
  }
  if (selected) {
    tone = SELECTED_TEXT;
  }
  let disc = DISC_DEFAULT;
  if (unavailable) {
    disc = DISC_UNAVAILABLE;
  }
  if (inRange) {
    disc = DISC_IN_RANGE;
  }
  if (selected) {
    disc = DISC_SELECTED;
  }

  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const wasActive = useRef(active);

  useEffect(() => {
    if (reduceMotion === true) {
      scale.value = 1;
    } else if (active && !wasActive.current) {
      scale.value = 0.88;
      scale.value = withSpring(1, selected ? SPRING.pop : SPRING.press);
    } else {
      scale.value = withTiming(1, { duration: DURATION.fast, easing: EASE });
    }
    wasActive.current = active;
  }, [active, reduceMotion, scale, selected]);

  const discStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  let hint: string | undefined;
  if (blocked && !isPast) {
    hint = "Already booked";
  } else if (inRange) {
    hint = "In your rental range";
  }

  return (
    <Pressable
      accessibilityHint={hint}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isPast, selected: active }}
      className={`h-12 ${CELL_WIDTH} items-center justify-center`}
      disabled={isPast}
      onPress={() => onPress(label)}
    >
      <Animated.View
        className={`size-10 items-center justify-center rounded-pill ${disc}`}
        style={discStyle}
      >
        <Text
          className={unavailable ? "line-through" : ""}
          tone={tone}
          variant="bodySm"
        >
          {day}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export interface NavButtonProps {
  icon: "chevron-left" | "chevron-right";
  label: string;
  onPress: () => void;
}

export function NavButton({ icon, label, onPress }: NavButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      className="size-11 items-center justify-center rounded-pill bg-muted active:bg-accent"
      onPress={onPress}
    >
      <Icon name={icon} size="sm" tone="foreground" />
    </Pressable>
  );
}

export const CALENDAR_CELL_WIDTH = CELL_WIDTH;
