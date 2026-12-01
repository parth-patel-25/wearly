import { SearchField } from "@wearly/ui-native/fields";
import { Icon } from "@wearly/ui-native/icon";
import { Pressable, View } from "react-native";

/**
 * Elegant search entry — a real field now.
 *
 * Tapping it opens the keyboard on Home instead of bouncing to Discover, which
 * keeps the first interaction on the screen the user is already reading. The
 * query is still owned by Discover: submitting hands it over, so Home never
 * grows a second filtering engine that could disagree with the server.
 *
 * The filter action opens the same sheet Discover uses. All filter state and
 * result counting live on the screen; this component only reports intent.
 */

interface HomeSearchProps {
  activeFilterCount?: number;
  onChange: (value: string) => void;
  onFilters: () => void;
  onSubmit: () => void;
  value: string;
}

export function HomeSearch({
  activeFilterCount = 0,
  onChange,
  onFilters,
  onSubmit,
  value,
}: HomeSearchProps) {
  const filtering = activeFilterCount > 0;
  return (
    <View className="flex-row items-center gap-3">
      <View className="flex-1">
        <SearchField
          accessibilityHint="Search the catalogue on Discover"
          onChange={onChange}
          onSubmit={onSubmit}
          placeholder="Search dresses, looks, jackets…"
          value={value}
        />
      </View>
      <Pressable
        accessibilityLabel={
          filtering
            ? `Open filters, ${activeFilterCount} active`
            : "Open filters"
        }
        accessibilityRole="button"
        className={`size-12 items-center justify-center rounded-pill border border-border active:bg-muted ${filtering ? "bg-accent" : "bg-card"}`}
        onPress={onFilters}
      >
        <Icon
          name="sliders"
          tone={filtering ? "accent-foreground" : "foreground"}
        />
      </Pressable>
    </View>
  );
}
