import { useSession } from "@core/providers/session-provider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  NotificationPreferences,
  UpdateNotificationPreferencesInput,
} from "@wearly/shared/api/types";
import { notificationKeys } from "../lib/notification-keys";
import { notificationApi } from "../services/notification-api";

export function useNotificationPreferences() {
  const { state } = useSession();

  return useQuery({
    enabled: state.isAuthenticated,
    queryFn: () => notificationApi.getPreferences(),
    queryKey: notificationKeys.preferences,
    staleTime: 60_000,
  });
}

interface Rollback {
  previous?: NotificationPreferences;
}

/**
 * Preferences save immediately.
 *
 * The switch flips before the request leaves, and a failure restores the
 * server's previous value so the control never claims a setting that was not
 * written. The screen owns the success/error toast.
 */
export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation<
    NotificationPreferences,
    Error,
    UpdateNotificationPreferencesInput,
    Rollback
  >({
    mutationFn: (input) => notificationApi.updatePreferences(input),
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          notificationKeys.preferences,
          context.previous
        );
      }
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({
        queryKey: notificationKeys.preferences,
      });
      const previous = queryClient.getQueryData<NotificationPreferences>(
        notificationKeys.preferences
      );
      if (previous) {
        queryClient.setQueryData<NotificationPreferences>(
          notificationKeys.preferences,
          { ...previous, ...input }
        );
      }
      return { previous };
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.preferences,
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(notificationKeys.preferences, data);
    },
  });
}
