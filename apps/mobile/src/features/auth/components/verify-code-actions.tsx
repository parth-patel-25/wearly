import { authTab } from "@core/routing/routes";
import { useResendTimer } from "@features/auth/hooks/use-resend-timer";
import type { VerifyCompletionStatus } from "@features/auth/hooks/use-verify-completion";
import { Button } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { authClient } from "@/lib/auth-client";

interface VerifyCodeActionsProps {
  email: string;
  isSubmitting: boolean;
  onRetry: () => void;
  onVerify: () => void;
  status: VerifyCompletionStatus;
}

function verifyLabel(
  status: VerifyCompletionStatus,
  isSubmitting: boolean
): string {
  if (status === "signing-in") {
    return "Signing you in…";
  }
  if (isSubmitting) {
    return "Verifying…";
  }
  return "Verify";
}

export function VerifyCodeActions({
  email,
  isSubmitting,
  onRetry,
  onVerify,
  status,
}: VerifyCodeActionsProps) {
  const router = useRouter();
  const toast = useToast();
  const timer = useResendTimer();
  const [isResending, setIsResending] = useState(false);
  const isBusy = isSubmitting || status === "signing-in";

  const resend = async () => {
    setIsResending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });
      if (error) {
        toast.show(error.message ?? "Could not send another code", "error");
        return;
      }
      timer.restart();
      toast.show(`A new code is on its way to ${email}`, "success");
    } finally {
      setIsResending(false);
    }
  };

  if (status === "failed") {
    return (
      <View className="gap-3">
        <Text className="text-center" tone="destructive" variant="bodySm">
          {
            "Your email is verified, but we couldn't finish signing you in. Try again or log in with your password."
          }
        </Text>
        <Button onPress={onRetry} size="lg">
          Try signing in again
        </Button>
        <Button
          onPress={() => router.replace(authTab("login"))}
          size="lg"
          variant="outline"
        >
          Go to Log In
        </Button>
      </View>
    );
  }

  return (
    <View className="gap-6">
      {status === "idle" ? (
        <View className="flex-row items-center justify-center gap-2">
          {timer.canResend ? (
            <Pressable
              accessibilityRole="button"
              disabled={isResending}
              hitSlop={8}
              onPress={resend}
            >
              <Text className="text-center" tone="primary" variant="bodySm">
                {isResending ? "Sending a new code…" : "Resend code"}
              </Text>
            </Pressable>
          ) : (
            <Text tone="muted-foreground" variant="bodySm">
              Resend code in {timer.formatted}
            </Text>
          )}
        </View>
      ) : null}

      <View className="gap-3">
        {status === "signing-in" ? (
          <Text
            className="text-center"
            tone="muted-foreground"
            variant="bodySm"
          >
            Email verified — signing you in…
          </Text>
        ) : null}
        <Button disabled={isBusy} loading={isBusy} onPress={onVerify} size="lg">
          {verifyLabel(status, isSubmitting)}
        </Button>
      </View>
    </View>
  );
}
