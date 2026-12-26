import { SUPPORT_EMAIL } from "@shared/constants/links";
import { BottomSheet } from "@wearly/ui-native/bottom-sheet";
import { Button } from "@wearly/ui-native/button";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { View } from "react-native";

import { openExternal } from "../lib/open-external";

/**
 * Support information.
 *
 * There is no support destination configured in this build, so this view does
 * not invent one. It gives general safety guidance and, only when an
 * address is configured through the environment, offers a way to write in.
 */

export interface SupportSheetProps {
  onClose: () => void;
  open: boolean;
}

export function SupportSheet({ onClose, open }: SupportSheetProps) {
  const toast = useToast();

  const emailSupport = async () => {
    if (SUPPORT_EMAIL === null) {
      return;
    }
    const opened = await openExternal(`mailto:${SUPPORT_EMAIL}`);
    if (!opened) {
      toast.show("Could not open your email app", "error");
    }
  };

  return (
    <BottomSheet onClose={onClose} open={open} title="Help & support">
      <Text variant="bodyMd">
        Questions about a listing, a rental or your account? Always meet in a
        public place and check the piece together before you confirm handover.
      </Text>
      {SUPPORT_EMAIL === null ? (
        <Text tone="muted-foreground" variant="caption">
          Email support is not available yet.
        </Text>
      ) : (
        <View className="w-full">
          <Button onPress={emailSupport} size="lg" variant="soft">
            Email support
          </Button>
        </View>
      )}
    </BottomSheet>
  );
}
