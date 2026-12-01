import { NotificationBell } from "@features/notifications/components/notification-bell";
import { Avatar } from "@wearly/ui-native/avatar";
import { Skeleton } from "@wearly/ui-native/skeleton";
import { Text } from "@wearly/ui-native/text";
import { Pressable, View } from "react-native";

/**
 * Personalised header.
 *
 * One row: avatar first, then the greeting with its contextual line, then a
 * single notification action at the end. Attention should fall through to the
 * content below, not pool here — so no background fill, no tabs, no second
 * row, and the greeting stays a step down from hero type.
 *
 * While the session is still being read the row holds its shape with skeletons
 * instead of greeting a guest who may turn out to be signed in: the avatar and
 * the name are the two things that would otherwise change under the user's
 * eyes a moment after the screen settles.
 */

interface HomeHeaderProps {
  image: string | null;
  loading?: boolean;
  name: string | null;
  onNotifications: () => void;
  onProfile: () => void;
  unreadCount: number;
}

function greetingFor(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 18) {
    return "Good afternoon";
  }
  return "Good evening";
}

export function HomeHeader({
  image,
  loading = false,
  name,
  onNotifications,
  onProfile,
  unreadCount,
}: HomeHeaderProps) {
  const displayName = name?.split(" ")[0] ?? "Stylist";
  const greeting = `${greetingFor()}, ${displayName} 👋`;

  if (loading) {
    return (
      <View className="flex-row items-center gap-3">
        <Skeleton className="size-14 rounded-avatar" />
        <View className="flex-1 justify-center gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-32" />
        </View>
        <Skeleton className="h-12 w-20 rounded-pill" />
      </View>
    );
  }

  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        accessibilityLabel={name ? `${name}'s profile` : "Profile"}
        accessibilityRole="button"
        onPress={onProfile}
      >
        <Avatar name={name ?? undefined} size="lg" src={image ?? undefined} />
      </Pressable>
      <View className="flex-1 justify-center gap-0">
        {/* `buttonLg` (16px, medium) keeps the medium weight one step down —
            stacked tight over the bodySm description, still locked to one line. */}
        <Text numberOfLines={1} variant="buttonLg">
          {greeting}
        </Text>
        <Text tone="muted-foreground" variant="bodySm">
          What are you dressing for?
        </Text>
      </View>
      <NotificationBell count={unreadCount} onPress={onNotifications} />
    </View>
  );
}
