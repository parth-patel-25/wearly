import { Skeleton } from "@wearly/ui-native/skeleton";
import { View } from "react-native";

const CARDS = [0, 1, 2, 3];

/**
 * The saved grid's first paint.
 *
 * Profile's header already shimmers while the session resolves; without this
 * the grid below it flashed "Nothing saved yet" for the length of the
 * favourites request, which reads as data loss rather than loading. Two
 * columns of tall cards match the real grid so the swap is quiet.
 */
export function SavedGridSkeleton() {
  return (
    <View className="flex-row flex-wrap">
      {CARDS.map((key) => (
        <View
          className={key % 2 === 0 ? "w-1/2 pr-2 pb-6" : "w-1/2 pb-6 pl-2"}
          key={key}
        >
          <View className="gap-2">
            <Skeleton className="aspect-3/4 w-full rounded-media" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </View>
        </View>
      ))}
    </View>
  );
}
