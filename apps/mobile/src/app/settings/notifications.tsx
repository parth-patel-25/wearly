import { useNotificationsPermission } from "@core/providers/notification-provider";
import { ROUTES } from "@core/routing/routes";
import { NotificationPermissionCard } from "@features/notifications/components/notification-permission-card";
import { NotificationSettingRow } from "@features/notifications/components/notification-setting-row";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@features/notifications/hooks/use-notification-preferences";
import {
  type QuietHoursInput,
  QuietHoursSchema,
} from "@features/notifications/validations/notification-settings.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, IconButton } from "@wearly/ui-native/button";
import { Card } from "@wearly/ui-native/card";
import { TextField } from "@wearly/ui-native/fields";
import { Spinner } from "@wearly/ui-native/spinner";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import type { FieldErrors } from "react-hook-form";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

/**
 * Notification settings.
 *
 * Two layers, kept visibly separate: what this device allows (the OS) and what
 * this account wants (the server). Switches save immediately; quiet hours are
 * a small validated form because two times only make sense together. A failed
 * write is restored by the hook and reported here, so no control ever keeps a
 * value the server did not accept.
 */

type PreferenceKey = "retentionEnabled" | "transactionalEnabled";

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const toast = useToast();
  const { permission } = useNotificationsPermission();
  const { data, error, isPending, refetch } = useNotificationPreferences();
  const update = useUpdateNotificationPreferences();

  const { control, handleSubmit, reset } = useForm<QuietHoursInput>({
    defaultValues: {
      quietHoursEnd: data?.quietHoursEnd ?? "08:00",
      quietHoursStart: data?.quietHoursStart ?? "22:00",
    },
    mode: "onBlur",
    resolver: zodResolver(QuietHoursSchema),
  });

  useEffect(() => {
    if (data) {
      reset({
        quietHoursEnd: data.quietHoursEnd,
        quietHoursStart: data.quietHoursStart,
      });
    }
  }, [data, reset]);

  const save = (input: Parameters<typeof update.mutate>[0], done: string) => {
    update.mutate(input, {
      onError: (cause) => toast.show(cause.message, "error"),
      onSuccess: () => toast.show(done, "success"),
    });
  };

  const toggle = (key: PreferenceKey, value: boolean) => {
    save({ [key]: value }, value ? "Saved" : "Turned off");
  };

  const submitQuietHours = handleSubmit(
    (values) =>
      save(
        {
          quietHoursEnd: values.quietHoursEnd,
          quietHoursStart: values.quietHoursStart,
        },
        "Quiet hours saved"
      ),
    (errors: FieldErrors<QuietHoursInput>) => {
      const first = errors.quietHoursStart ?? errors.quietHoursEnd;
      toast.show(first?.message ?? "Check the highlighted fields", "error");
    }
  );

  return (
    <View className="flex-1 bg-background pt-safe">
      <View className="flex-row items-center px-gutter pt-4 pb-2">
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
        <View aria-hidden className="size-12" />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          className="flex-1"
          contentContainerClassName="gap-6 px-gutter pt-4 pb-12"
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {permission === "unavailable" ? null : <NotificationPermissionCard />}

          {isPending ? (
            <View className="items-center py-12">
              <Spinner />
            </View>
          ) : null}

          {error ? (
            <View className="items-center gap-4 py-8">
              <Text
                className="text-center"
                tone="muted-foreground"
                variant="bodyMd"
              >
                {error instanceof Error
                  ? error.message
                  : "Could not load your notification settings."}
              </Text>
              <Button onPress={() => refetch()} variant="outline">
                Try again
              </Button>
            </View>
          ) : null}

          {data ? (
            <>
              <View className="gap-3">
                <Text variant="headingSm">Booking updates</Text>
                <Card className="overflow-hidden p-0">
                  <NotificationSettingRow
                    detail="Requests, acceptances, meetups and returns for your bookings."
                    label="Booking updates"
                    onValueChange={(value) =>
                      toggle("transactionalEnabled", value)
                    }
                    value={data.transactionalEnabled}
                  />
                  <NotificationSettingRow
                    detail="Occasional nudges about pieces and rentals worth returning for."
                    label="Reminders and suggestions"
                    onValueChange={(value) => toggle("retentionEnabled", value)}
                    value={data.retentionEnabled}
                  />
                </Card>
              </View>

              <View className="gap-3">
                <Text variant="headingSm">Quiet hours</Text>
                <Card className="overflow-hidden p-0">
                  <NotificationSettingRow
                    detail="High-priority booking changes still come through."
                    label="Quiet hours"
                    onValueChange={(value) =>
                      save({ quietHoursEnabled: value }, "Quiet hours updated")
                    }
                    value={data.quietHoursEnabled}
                  />
                  {data.quietHoursEnabled ? (
                    <View className="gap-4 border-border border-t p-4">
                      <Text tone="muted-foreground" variant="caption">
                        Reminders and suggestions wait until quiet hours end.
                      </Text>
                      <Controller
                        control={control}
                        name="quietHoursStart"
                        render={({
                          field: { onBlur, onChange, value },
                          fieldState,
                        }) => (
                          <TextField
                            error={fieldState.error?.message}
                            keyboardType="numbers-and-punctuation"
                            label="Starts"
                            maxLength={5}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            placeholder="22:00"
                            value={value}
                          />
                        )}
                      />
                      <Controller
                        control={control}
                        name="quietHoursEnd"
                        render={({
                          field: { onBlur, onChange, value },
                          fieldState,
                        }) => (
                          <TextField
                            error={fieldState.error?.message}
                            keyboardType="numbers-and-punctuation"
                            label="Ends"
                            maxLength={5}
                            onBlur={onBlur}
                            onChangeText={onChange}
                            placeholder="08:00"
                            value={value}
                          />
                        )}
                      />
                      <Button
                        loading={update.isPending}
                        onPress={submitQuietHours}
                        size="sm"
                        variant="outline"
                      >
                        Save quiet hours
                      </Button>
                    </View>
                  ) : null}
                </Card>
              </View>
            </>
          ) : null}

          <Button
            onPress={() => router.push(ROUTES.notifications)}
            variant="ghost"
          >
            Open your inbox
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
