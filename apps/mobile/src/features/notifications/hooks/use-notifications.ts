import { useSession } from "@core/providers/session-provider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ListNotificationsResponse } from "@wearly/shared/api/types";
import { notificationKeys } from "../lib/notification-keys";
import { notificationApi } from "../services/notification-api";

/** One size for every reader, so Home and the inbox share one cache entry. */
const INBOX_LIMIT = 50;

export function useNotifications() {
  const { state } = useSession();

  return useQuery({
    enabled: state.isAuthenticated,
    queryFn: () => notificationApi.list({ limit: INBOX_LIMIT, offset: 0 }),
    queryKey: notificationKeys.list(INBOX_LIMIT),
    staleTime: 30_000,
  });
}

/** The bell's badge. No account or no rows means no badge. */
export function useUnreadCount(): number {
  const { data } = useNotifications();
  return data?.unreadCount ?? 0;
}

interface Rollback {
  previous?: ListNotificationsResponse;
}

function listKey() {
  return notificationKeys.list(INBOX_LIMIT);
}

/**
 * Marking read is optimistic: tapping a row must open it immediately, and the
 * dot disappearing a moment before the server confirms is the correct trade.
 * A failure restores the previous list rather than leaving a lie on screen.
 */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string, Rollback>({
    mutationFn: (id) => notificationApi.markRead(id),
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(listKey(), context.previous);
      }
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });
      const previous = queryClient.getQueryData<ListNotificationsResponse>(
        listKey()
      );
      if (previous) {
        const wasUnread = previous.items.some(
          (item) => item.id === id && item.readAt === null
        );
        queryClient.setQueryData<ListNotificationsResponse>(listKey(), {
          ...previous,
          items: previous.items.map((item) =>
            item.id === id && item.readAt === null
              ? { ...item, readAt: new Date().toISOString() }
              : item
          ),
          unreadCount: wasUnread
            ? Math.max(0, previous.unreadCount - 1)
            : previous.unreadCount,
        });
      }
      return { previous };
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void, Rollback>({
    mutationFn: () => notificationApi.markAllRead(),
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(listKey(), context.previous);
      }
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });
      const previous = queryClient.getQueryData<ListNotificationsResponse>(
        listKey()
      );
      if (previous) {
        const readAt = new Date().toISOString();
        queryClient.setQueryData<ListNotificationsResponse>(listKey(), {
          ...previous,
          items: previous.items.map((item) => ({
            ...item,
            readAt: item.readAt ?? readAt,
          })),
          unreadCount: 0,
        });
      }
      return { previous };
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
