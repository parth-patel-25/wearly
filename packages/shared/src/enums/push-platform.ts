/**
 * Device platform for push tokens.
 *
 * Stored separately from the report so delivery can reason about a platform
 * without parsing a user agent. Values match Expo's own platform strings.
 */
export const PUSH_PLATFORMS = {
  ANDROID: "android",
  IOS: "ios",
} as const;

export const PUSH_PLATFORM_VALUES = Object.values(PUSH_PLATFORMS) as [
  (typeof PUSH_PLATFORMS)[keyof typeof PUSH_PLATFORMS],
  ...(typeof PUSH_PLATFORMS)[keyof typeof PUSH_PLATFORMS][],
];

export type PushPlatform = (typeof PUSH_PLATFORM_VALUES)[number];
