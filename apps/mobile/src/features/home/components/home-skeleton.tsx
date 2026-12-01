import { Skeleton } from "@wearly/ui-native/skeleton";
import { View } from "react-native";

const RAIL_PLACEHOLDERS = [0, 1];

/**
 * Home's first paint, before the catalogue arrives.
 *
 * The sheet used to render its headings against an empty feed: no hero, no
 * cards, just copy that looked like a bug while a cold API answered. This
 * mirrors the real rhythm — hero, rail, two-column grid — so the first load
 * reads as "almost there" rather than "nothing here".
 */
export function HomeSkeleton() {
  return (
    <View className="gap-10">
      <View className="gap-2">
        <Skeleton className="aspect-video w-full rounded-card" />
        <Skeleton className="mt-2 h-3 w-24" />
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
      </View>

      <View className="gap-3">
        <Skeleton className="h-3 w-28" />
        <View className="flex-row gap-3">
          {RAIL_PLACEHOLDERS.map((key) => (
            <Skeleton className="h-9 w-24 rounded-pill" key={key} />
          ))}
        </View>
      </View>

      <View className="gap-4">
        <Skeleton className="h-5 w-40" />
        <View className="flex-row gap-4">
          {RAIL_PLACEHOLDERS.map((key) => (
            <View className="w-40 gap-2" key={key}>
              <Skeleton className="aspect-3/4 w-full rounded-media" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
