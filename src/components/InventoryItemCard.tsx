import { Ionicons } from "@expo/vector-icons";
import { Pressable, Switch, Text, View } from "react-native";

import { cardShadow, palette } from "../theme";
import type { InventoryItem, Json } from "../types";

type InventoryItemCardProps = {
  item: InventoryItem;
  onDelete: () => void;
  onDecrement: () => void;
  onIncrement: () => void;
  onToggleVisibility: () => void;
};

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  Discrete: "border-sky-200 bg-sky-50",
  ICs: "border-violet-200 bg-violet-50",
  Power: "border-amber-200 bg-amber-50",
  Modules: "border-rose-200 bg-rose-50",
  Other: "border-circuit-border bg-circuit-bg",
};

const CATEGORY_TEXT_STYLES: Record<string, string> = {
  Discrete: "text-sky-700",
  ICs: "text-violet-700",
  Power: "text-amber-700",
  Modules: "text-rose-700",
  Other: "text-circuit-muted",
};

function formatJsonValue(value: Json): string {
  if (value === null) return "null";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function formatSpecs(specs: Json): string {
  if (specs === null) return "No spec notes";
  if (typeof specs === "string") return specs.trim() || "No spec notes";
  if (typeof specs === "number" || typeof specs === "boolean") {
    return String(specs);
  }
  if (Array.isArray(specs)) {
    return specs.length > 0 ? `${specs.length} spec entries` : "No spec notes";
  }

  const parts: string[] = [];
  for (const [key, value] of Object.entries(specs)) {
    if (value !== undefined) {
      parts.push(`${key}: ${formatJsonValue(value)}`);
    }
  }

  return parts.length > 0 ? parts.join(" · ") : "No spec notes";
}

function TradeVisibleBadge() {
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-circuit-accent-tint px-2 py-0.5">
      <View className="h-1.5 w-1.5 rounded-full bg-circuit-accent" />
      <Text className="text-[9px] font-bold uppercase tracking-wider text-circuit-accent-deep">
        Trade Visible
      </Text>
    </View>
  );
}

export function InventoryItemCard({
  item,
  onDelete,
  onDecrement,
  onIncrement,
  onToggleVisibility,
}: InventoryItemCardProps) {
  const categoryBadge =
    CATEGORY_BADGE_STYLES[item.category] ?? CATEGORY_BADGE_STYLES.Other;
  const categoryText =
    CATEGORY_TEXT_STYLES[item.category] ?? CATEGORY_TEXT_STYLES.Other;
  const canDecrement = item.qty > 1;

  return (
    <View
      className="rounded-2xl border border-circuit-border bg-circuit-panel p-4"
      style={cardShadow}
    >
      <View className="flex-row items-start gap-3">
        <View className="flex-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-base font-bold text-circuit-ink">
              {item.component_name}
            </Text>
            {item.is_public ? <TradeVisibleBadge /> : null}
          </View>

          <View className="mt-2 flex-row items-center gap-2">
            <View
              className={`rounded-full border px-2 py-0.5 ${categoryBadge}`}
            >
              <Text
                className={`text-[10px] font-bold uppercase tracking-wider ${categoryText}`}
              >
                {item.category}
              </Text>
            </View>
            <Text className="text-[10px] uppercase tracking-wider text-circuit-placeholder">
              #{item.id.slice(-6).toUpperCase()}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityLabel={`Delete ${item.component_name}`}
          accessibilityRole="button"
          onPress={onDelete}
          className="h-8 w-8 items-center justify-center rounded-lg border border-circuit-border bg-circuit-bg"
        >
          <Ionicons name="trash-outline" size={15} color={palette.muted} />
        </Pressable>
      </View>

      <Text
        className="mt-3 text-xs leading-5 text-circuit-muted"
        numberOfLines={2}
      >
        {formatSpecs(item.specs)}
      </Text>

      <View className="mt-4 flex-row items-center justify-between border-t border-circuit-border pt-3">
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityLabel={`Decrease ${item.component_name} quantity`}
            accessibilityRole="button"
            disabled={!canDecrement}
            onPress={onDecrement}
            className={`h-8 w-8 items-center justify-center rounded-lg border ${
              canDecrement
                ? "border-circuit-border bg-circuit-bg"
                : "border-circuit-border/50 bg-circuit-bg/50 opacity-40"
            }`}
          >
            <Ionicons
              name="remove"
              size={16}
              color={canDecrement ? palette.accent : palette.border}
            />
          </Pressable>

          <View className="min-w-[36px] items-center">
            <Text className="text-sm font-black text-circuit-ink">
              {item.qty}
            </Text>
            <Text className="text-[8px] uppercase tracking-wider text-circuit-placeholder">
              qty
            </Text>
          </View>

          <Pressable
            accessibilityLabel={`Increase ${item.component_name} quantity`}
            accessibilityRole="button"
            onPress={onIncrement}
            className="h-8 w-8 items-center justify-center rounded-lg border border-circuit-border bg-circuit-bg"
          >
            <Ionicons name="add" size={16} color={palette.accent} />
          </Pressable>
        </View>

        <View className="flex-row items-center gap-2">
          <View>
            <Text className="text-right text-[10px] font-bold uppercase tracking-wider text-circuit-ink">
              {item.is_public ? "Public" : "Private"}
            </Text>
            <Text className="text-right text-[9px] text-circuit-placeholder">
              {item.is_public ? "Trade board" : "Owner only"}
            </Text>
          </View>

          <Switch
            accessibilityLabel={`Toggle public visibility for ${item.component_name}`}
            ios_backgroundColor={palette.border}
            onValueChange={onToggleVisibility}
            thumbColor={palette.panel}
            trackColor={{ false: palette.border, true: palette.accent }}
            value={item.is_public}
          />
        </View>
      </View>
    </View>
  );
}
