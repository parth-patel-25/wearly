import { IconButton } from "@wearly/ui-native/button";
import { BlurTargetView, BlurView } from "expo-blur";
import { Image } from "expo-image";
import { useRef } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";

/**
 * Full-screen profile photo preview.
 *
 * The backdrop is a blurred copy of the same photo. That is deliberate: the
 * preview lives in a `Modal`, which is its own native window on Android, so a
 * `BlurView` there cannot capture the profile screen underneath it. Wrapping
 * the backdrop image in a `BlurTargetView` and handing its ref to `BlurView`
 * satisfies the Android blur API instead of silently falling back to no blur.
 *
 * Tapping the backdrop or the close button dismisses; tapping the photo itself
 * is deliberately inert so a close never happens by accident while someone is
 * looking at it.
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
  const blurTarget = useRef<View | null>(null);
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
        {/* The source the Android blur reads. The image is already softened so
            older Android versions without the RenderNode path still get a
            blurred backdrop instead of a sharp duplicate. */}
        <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
          <Image
            blurRadius={40}
            contentFit="cover"
            source={{ uri: image ?? undefined }}
            style={StyleSheet.absoluteFill}
          />
        </BlurTargetView>
        <BlurView
          blurMethod="dimezisBlurViewSdk31Plus"
          blurTarget={blurTarget}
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
