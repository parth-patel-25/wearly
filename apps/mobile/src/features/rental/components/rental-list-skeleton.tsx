import { Card } from "@wearly/ui-native/card";
import { Skeleton } from "@wearly/ui-native/skeleton";
import { View } from "react-native";

const PLACEHOLDERS = [0, 1, 2];

/**
 * The shape of a rental card while its tab is fetching.
 *
 * Each role is a different query key, so switching Renting → Lending starts a
 * fresh load. The skeleton keeps that moment honest: the screen never looks
 * empty for a second before the other list arrives.
 */
export function RentalListSkeleton() {
  return (
    <View className="gap-3">
      {PLACEHOLDERS.map((key) => (
        <Card className="gap-4 p-4" key={key}>
          <View className="flex-row items-center gap-3">
            <Skeleton className="size-14 rounded-card" />
            <View className="flex-1 gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </View>
            <Skeleton className="h-6 w-16 rounded-pill" />
          </View>
          <Skeleton className="h-3 w-1/2" />
        </Card>
      ))}
    </View>
  );
}
