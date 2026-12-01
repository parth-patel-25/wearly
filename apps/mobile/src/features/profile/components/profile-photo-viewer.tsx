import { IconButton } from "@wearly/ui-native/button";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { Modal, Pressable, StyleSheet, View } from "react-native";

/**
 * Full-screen profile photo preview.
 *
 * The blurred backdrop keeps the photo — not the screen behind it — as the
 * subject. Tapping the backdrop or the close button dismisses; tapping the
 * photo itself is deliberately inert so a close never happens by accident
 * while someone is looking at it.
 *
 * This is an overlay, not layout: the blur has to cover the whole modal, and
 * every screen underneath it stays flexbox.
 */

export interface ProfilePhotoViewerProps {
  image: string | null;
  onClose: () => void;
  visible: boolean;
}

export function ProfilePhotoViewer({
  image,
  onClose,
  visible,
}: ProfilePhotoViewerProps) {
  const open = visible && typeof image === "string" && image.length > 0;

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={open}
    >
      <View
        accessibilityViewIsModal
        className="flex-1"
        importantForAccessibility="yes"
      >
        <BlurView
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={55}
          style={StyleSheet.absoluteFill}
          tint="dark"
        />
        <Pressable
          accessibilityLabel="Close photo preview"
          accessibilityRole="button"
          className="flex-1 px-gutter pt-safe pb-10"
          onPress={onClose}
        >
          <View className="flex-row justify-end py-3">
            <IconButton
              accessibilityLabel="Close photo"
              icon="close"
              onPress={onClose}
              variant="soft"
            />
          </View>
          <View className="flex-1 items-center justify-center">
            {/* A nested press target keeps a tap on the photo from reaching the
                dismiss surface underneath it. */}
            <Pressable
              accessibilityLabel="Profile photo"
              accessibilityRole="image"
              className="w-full max-w-md"
              onPress={() => undefined}
            >
              <Image
                contentFit="contain"
                source={{ uri: image ?? undefined }}
                style={{
                  aspectRatio: 1,
                  borderRadius: 24,
                  width: "100%",
                }}
                transition={200}
              />
            </Pressable>
          </View>
        </Pressable>
      </View>
    </Modal>
  );
}
