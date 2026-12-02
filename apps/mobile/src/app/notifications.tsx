import { useSession } from "@core/providers/session-provider";
import {
  hrefForRoute,
  routeFromData,
  routeFromLink,
} from "@core/routing/deep-links";
import { ROUTES } from "@core/routing/routes";
import { NotificationRow } from "@features/notifications/components/notification-row";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@features/notifications/hooks/use-notifications";
import { notificationApi } from "@features/notifications/services/notification-api";
import type { NotificationInboxItem } from "@wearly/shared/api/types";
import { AppList } from "@wearly/ui-native/app-list";
import { Button, IconButton } from "@wearly/ui-native/button";
import { EmptyState } from "@wearly/ui-native/display";
import { Spinner } from "@wearly/ui-native/spinner";
import { Text } from "@wearly/ui-native/text";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Notifications — the Home bell's destination.
 *
 * A server-backed inbox, not a derived view: every row is a delivery the API
 * actually wrote for this account. Opening a row marks it read and follows its
 * stored link through the shared allowlist, so a payload cannot navigate
 * somewhere the app does not know about.
 */

const ROW_SEPARATOR = <View className="h-3" />;

/**
 * The list's empty slot, chosen by the query's state rather than nested
 * ternaries inside JSX. Kept outside the screen so the render stays a
 * composition and each state reads on its own.
 */
function emptyStateFor(
  isPending: boolean,
  error: unknown,
  onRetry: () => void
) {
  if (isPending) {
    return (
      <View className="items-center py-16">
        <Spinner />
      </View>
    );
  }

  if (error) {
    return (
      <View className="items-center gap-4 py-12">
        <Text className="text-center" tone="muted-foreground" variant="bodyMd">
          {error instanceof Error
            ? error.message
            : "Could not load your notifications."}
        </Text>
        <Button onPress={onRetry} variant="outline">
          Try again
        </Button>
      </View>
    );
  }

  return (
    <EmptyState
      body="Booking updates, meetups and return reminders land here. Nothing needs your attention yet."
      icon="bell"
      title="You're all caught up"
    />
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state } = useSession();
  const { data, error, isPending, refetch, isRefetching } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const open = useCallback(
    (item: NotificationInboxItem) => {
      if (item.readAt === null) {
        markRead.mutate(item.id);
      }
      notificationApi.reportOpened(item.id).catch(() => undefined);

      const route = routeFromData(item.data) ?? routeFromLink(item.deepLink);
      if (route) {
        router.push(hrefForRoute(route));
      }
    },
    [markRead, router]
  );

  const items = state.isAuthenticated ? (data?.items ?? []) : [];
  const unread = data?.unreadCount ?? 0;

  return (
    <View className="flex-1 bg-background pt-safe">
      <View className="flex-row items-center px-3 pt-4 pb-2">
        <IconButton
          accessibilityLabel="Go back"
          icon="arrow-left"
          onPress={() => router.back()}
          variant="outline"
        />
        <View className="flex-1 items-center">
          <Text numberOfLines={1} variant="headingSm">
            Notifications
          </Text>
        </View>
        {state.isAuthenticated && unread > 0 ? (
          <Button
            disabled={markAllRead.isPending}
            loading={markAllRead.isPending}
            onPress={() => markAllRead.mutate()}
            size="sm"
            variant="ghost"
          >
            Read all
          </Button>
        ) : (
          <View aria-hidden className="size-12" />
        )}
      </View>

      {state.sessionStatus === "pending" ? (
        <View className="items-center py-16">
          <Spinner />
        </View>
      ) : null}

      {state.sessionStatus === "unauthenticated" ? (
        <View className="px-gutter pt-8">
          <EmptyState
            action={
              <Button onPress={() => router.push(ROUTES.signIn)}>
                Sign in
              </Button>
            }
            body="Notifications belong to an account, so they stay with your rentals across devices."
            icon="user"
            title="Sign in to see updates"
          />
        </View>
      ) : null}

      {state.isAuthenticated ? (
        <AppList
          // `px-2` (8px) keeps the cards close to the screen edge without
          // feeling cramped. The footer spacer below is the gesture-bar
          // clearance: padding on the list root can be clipped by FlashList's
          // recycled cells, so the last card needs real content after it.
          className="flex-1 px-2 pt-4"
          data={items}
          emptyState={emptyStateFor(isPending, error, refetch)}
          footer={<View style={{ height: insets.bottom + 16 }} />}
          keyExtractor={(item) => item.id}
          onRefresh={() => refetch()}
          refreshing={isRefetching}
          renderItem={({ item }) => (
            <NotificationRow item={item} onPress={open} />
          )}
          separator={ROW_SEPARATOR}
        />
      ) : null}
    </View>
  );
}
