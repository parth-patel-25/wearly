import { authTab } from "@core/routing/routes";
import { useVerifyCompletion } from "@features/auth/hooks/use-verify-completion";
import {
  OTP_LENGTH,
  type VerifyCodeInput,
  VerifyCodeSchema,
} from "@features/auth/validations/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconButton } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import type { FieldErrors } from "react-hook-form";
import { Controller, useForm } from "react-hook-form";
import { Pressable, TextInput, View } from "react-native";
import { authClient } from "@/lib/auth-client";
import { posthog } from "@/lib/posthog";
import { OtpSlots } from "./otp-slots";
import { VerifyCodeActions } from "./verify-code-actions";

interface VerifyCodeFormProps {
  email: string;
}

export function VerifyCodeForm({ email }: VerifyCodeFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { startSigningIn, status } = useVerifyCompletion();
  const inputRef = useRef<TextInput>(null);
  const verifyingRef = useRef(0);
  const [isFocused, setIsFocused] = useState(false);
  const { control, formState, handleSubmit } = useForm<VerifyCodeInput>({
    defaultValues: { otp: "" },
    mode: "onBlur",
    resolver: zodResolver(VerifyCodeSchema),
  });

  // Focus once the route transition settles so the keyboard opens on arrival
  // and the first slot shows as active without a tap.
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => inputRef.current?.focus(), 250);
      return () => clearTimeout(timeout);
    }, [])
  );

  const submit = handleSubmit(
    async ({ otp: code }) => {
      if (verifyingRef.current > 0 || status !== "idle") {
        return;
      }
      verifyingRef.current = 1;
      try {
        const { error } = await authClient.emailOtp.verifyEmail({
          email,
          otp: code,
        });
        if (error) {
          toast.show(error.message ?? "That code did not work", "error");
          inputRef.current?.focus();
          return;
        }
        posthog?.capture("email_verified");
        // The email is verified; wait for the shared session store to report
        // authenticated before navigating, so Profile never flashes guest UI.
        startSigningIn();
      } finally {
        verifyingRef.current = 0;
      }
    },
    (errors: FieldErrors<VerifyCodeInput>) => {
      toast.show(
        errors.otp?.message ?? "Enter the 6-digit code from your email",
        "error"
      );
    }
  );

  const isIdle = status === "idle";

  return (
    <View className="flex-1 gap-6">
      <View className="flex-row items-center">
        <IconButton
          accessibilityLabel="Go back"
          icon="arrow-left"
          onPress={() => {
            if (router.canDismiss()) {
              router.back();
            } else {
              router.replace(authTab("login"));
            }
          }}
          variant="outline"
        />
      </View>

      <View className="gap-2">
        <Text variant="headingMd">Verification code</Text>
        <Text tone="muted-foreground" variant="bodySm">
          We sent to the e-mail{" "}
          <Text className="font-medium text-foreground" variant="bodySm">
            {email}
          </Text>
        </Text>
      </View>

      <View className="gap-4">
        <Pressable onPress={() => inputRef.current?.focus()}>
          <Controller
            control={control}
            name="otp"
            render={({ field: { value } }) => (
              <OtpSlots
                focused={isFocused && isIdle}
                invalid={Boolean(formState.errors.otp)}
                value={value}
              />
            )}
          />
        </Pressable>
        <Controller
          control={control}
          name="otp"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextInput
              accessibilityLabel="Verification code"
              autoCapitalize="none"
              autoComplete="one-time-code"
              autoFocus
              className="h-1 w-full opacity-0"
              editable={isIdle && !formState.isSubmitting}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              onBlur={() => {
                setIsFocused(false);
                onBlur();
              }}
              onChangeText={(text) => {
                const digits = text.replace(/\D/g, "").slice(0, OTP_LENGTH);
                onChange(digits);
                if (digits.length === OTP_LENGTH) {
                  submit();
                }
              }}
              onFocus={() => setIsFocused(true)}
              ref={inputRef}
              textContentType="oneTimeCode"
              value={value}
            />
          )}
        />
        {formState.errors.otp?.message ? (
          <Text tone="destructive" variant="caption">
            {formState.errors.otp.message}
          </Text>
        ) : null}
      </View>

      <VerifyCodeActions
        email={email}
        isSubmitting={formState.isSubmitting}
        onRetry={startSigningIn}
        onVerify={submit}
        status={status}
      />
    </View>
  );
}
