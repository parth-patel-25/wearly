import { ROUTES } from "@core/routing/routes";
import { useListingDraft } from "@features/listing/providers/listing-draft-provider";
import { uploadImage } from "@shared/lib/upload-image";
import { STORAGE_FOLDERS } from "@wearly/shared/enums";
import { Button } from "@wearly/ui-native/button";
import { Icon } from "@wearly/ui-native/icon";
import { Skeleton } from "@wearly/ui-native/skeleton";
import { Text } from "@wearly/ui-native/text";
import { useToast } from "@wearly/ui-native/toast";
import { launchCameraAsync } from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";

const MAX = 8;

export default function PhotosScreen() {
  const router = useRouter();
  const { draft, set } = useListingDraft();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState<string[]>([]);

  const pick = async () => {
    setLoading(true);
    try {
      const res = await launchCameraAsync({
        mediaTypes: "images",
        quality: 0.9,
      });
      if (res.canceled || !res.assets?.length) {
        return;
      }
      const assets = res.assets.slice(0, MAX - draft.photos.length);
      setPending(assets.map((a) => a.uri));
      // Upload each picked asset to the Supabase bucket via a signed URL
      // issued by the API, then store the resulting public URL in the draft.
      try {
        let currentPhotos = draft.photos;
        for (const a of assets) {
          // One at a time on purpose: each finished upload updates the draft
          // that the grid and its progress skeleton read from.
          // biome-ignore lint/performance/noAwaitInLoops: sequential uploads keep the draft in step with the visible list
          const uploaded = await uploadImage(a, STORAGE_FOLDERS.LISTINGS);
          setPending((p) => p.filter((u) => u !== a.uri));
          currentPhotos = [
            ...currentPhotos,
            { id: a.assetId ?? uploaded.path, uri: uploaded.publicUrl },
          ].slice(0, MAX);
          set({ photos: currentPhotos });
        }
        set({
          photos: currentPhotos.map((p, i) => ({ ...p, cover: i === 0 })),
        });
      } finally {
        setPending([]);
      }
    } catch (error) {
      toast.show(
        error instanceof Error ? error.message : "Could not open the camera",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const remove = (id: string) => {
    const filtered = draft.photos.filter((p) => p.id !== id);
    const coverSet = filtered.map((p, i) => ({ ...p, cover: i === 0 }));
    set({ photos: coverSet });
  };

  const setCover = (id: string) => {
    set({ photos: draft.photos.map((p) => ({ ...p, cover: p.id === id })) });
  };

  return (
    <View className="flex-1 bg-background pt-safe">
      <ScrollView
        className="flex-1 px-gutter"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="gap-2 pt-4">
          <Text variant="headingLg">Add photos</Text>
          <Text tone="muted-foreground" variant="bodySm">
            Show front, back, fabric detail, label and any imperfections.
          </Text>
        </View>
        <View className="mt-4 flex-row flex-wrap gap-3">
          {draft.photos.map((p) => (
            <View className="relative" key={p.id} style={{ width: "30%" }}>
              <Image
                source={{ uri: p.uri }}
                style={{ aspectRatio: 1, borderRadius: 12, width: "100%" }}
              />
              {p.cover ? (
                <View className="absolute bottom-1 left-1 rounded-pill bg-primary px-2 py-0.5">
                  <Text tone="primary-foreground" variant="caption">
                    Cover
                  </Text>
                </View>
              ) : (
                <PressableCover onPress={() => setCover(p.id)} />
              )}
              <PressableRemove onPress={() => remove(p.id)} />
            </View>
          ))}
          {pending.map((uri) => (
            <View
              className="relative items-center justify-center"
              key={uri}
              style={{ aspectRatio: 1, width: "30%" }}
            >
              <Image
                source={{ uri }}
                style={{
                  aspectRatio: 1,
                  borderRadius: 12,
                  opacity: 0.6,
                  width: "100%",
                }}
              />
              <View className="absolute inset-0 items-center justify-center">
                <Skeleton className="size-10 rounded-pill" />
              </View>
            </View>
          ))}
        </View>
        <View className="mt-6 gap-3">
          <Button
            disabled={loading || draft.photos.length >= MAX}
            onPress={pick}
          >
            Take photo
          </Button>
          <Text
            className="text-center"
            tone="muted-foreground"
            variant="caption"
          >
            Photos are taken in the app, so every listing shows the real piece
            in the same light.
          </Text>
        </View>
      </ScrollView>
      <View className="px-gutter pb-6">
        <Button
          disabled={draft.photos.length < 1}
          onPress={() => router.push(ROUTES.listDetails)}
        >
          Continue
        </Button>
      </View>
    </View>
  );
}

function PressableCover({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityLabel="Use this photo as the cover"
      accessibilityRole="button"
      className="absolute right-1.5 bottom-1.5 rounded-pill border border-border bg-background/90 px-2 py-1 active:bg-muted"
      hitSlop={6}
      onPress={onPress}
    >
      <Text variant="caption">Set cover</Text>
    </Pressable>
  );
}

function PressableRemove({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityLabel="Remove photo"
      accessibilityRole="button"
      // A round chip, not a glyph with a hardcoded `#0008` wash: the icon needs
      // a real 28px target to be tappable, and `bg-background` follows the theme
      // so the control stays legible over both a bright and a dark photo.
      className="absolute top-1.5 right-1.5 size-7 items-center justify-center rounded-pill border border-border bg-background/90 active:bg-muted"
      hitSlop={8}
      onPress={onPress}
    >
      <Icon name="close" size="xs" />
    </Pressable>
  );
}
