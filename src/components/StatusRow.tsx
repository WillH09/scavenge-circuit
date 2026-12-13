import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { palette } from "../theme";

type StatusRowProps = {
  label: string;
  detail: string;
  badge?: string;
  icon: keyof typeof Ionicons.glyphMap;
};

export function StatusRow({
  label,
  detail,
  badge = "Active",
  icon,
}: StatusRowProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-circuit-border bg-circuit-bg p-3.5">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-circuit-accent-tint">
        <Ionicons name={icon} size={19} color={palette.accent} />
      </View>

      <View className="flex-1">
        <Text className="text-sm font-semibold text-circuit-ink">{label}</Text>
        <Text className="mt-0.5 text-xs leading-4 text-circuit-muted">
          {detail}
        </Text>
      </View>

      <View className="flex-row items-center gap-1.5 rounded-full bg-circuit-accent-tint px-2.5 py-1">
        <View className="h-1.5 w-1.5 rounded-full bg-circuit-accent" />
        <Text className="text-[10px] font-bold uppercase tracking-wider text-circuit-accent-deep">
          {badge}
        </Text>
      </View>
    </View>
  );
}
