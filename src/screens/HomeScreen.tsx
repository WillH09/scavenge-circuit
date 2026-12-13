import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { StatusRow } from "../components/StatusRow";
import { cardShadow, palette } from "../theme";

const statuses = [
  {
    icon: "color-palette-outline" as const,
    label: "NativeWind styling",
    detail: "Tailwind utility classes are compiling",
    badge: "Active",
  },
  {
    icon: "phone-portrait-outline" as const,
    label: "Safe area context",
    detail: "Screen insets handled across devices",
    badge: "Active",
  },
  {
    icon: "pulse-outline" as const,
    label: "Reanimated 4",
    detail: "Motion runtime installed and ready",
    badge: "Ready",
  },
  {
    icon: "server-outline" as const,
    label: "Supabase JS",
    detail: "Backend client dependency installed",
    badge: "Installed",
  },
];

export function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-circuit-bg" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="flex-grow px-5 pb-8 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-3">
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl bg-circuit-accent"
            style={cardShadow}
          >
            <Ionicons name="hardware-chip" size={26} color={palette.panel} />
          </View>

          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-[0.28em] text-circuit-accent-deep">
              Build 001 · Foundation
            </Text>
            <Text className="mt-1 text-3xl font-black tracking-tight text-circuit-ink">
              Scavenge Circuit
            </Text>
          </View>
        </View>

        <Text className="mt-5 max-w-[34ch] text-sm leading-6 text-circuit-muted">
          Match rescued e-waste with practical DIY projects. Build more, buy
          less, and keep useful components in the loop.
        </Text>

        <View
          className="mt-8 rounded-3xl border border-circuit-border bg-circuit-panel p-5"
          style={cardShadow}
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-circuit-muted">
              System status
            </Text>
            <View className="flex-row items-center gap-1.5 rounded-full bg-circuit-accent-tint px-2.5 py-1">
              <View className="h-1.5 w-1.5 rounded-full bg-circuit-accent" />
              <Text className="text-[10px] font-bold uppercase tracking-wider text-circuit-accent-deep">
                Online
              </Text>
            </View>
          </View>

          <View className="mt-4 gap-2">
            {statuses.map((status) => (
              <StatusRow key={status.label} {...status} />
            ))}
          </View>
        </View>

        <View className="mt-4 flex-row items-center gap-3 rounded-2xl border border-dashed border-circuit-border bg-circuit-panel px-4 py-3.5">
          <Ionicons
            name="construct-outline"
            size={18}
            color={palette.solar}
          />
          <Text className="flex-1 text-xs leading-5 text-circuit-muted">
            NativeWind is rendering this card. Change a Tailwind class and
            watch it update live.
          </Text>
        </View>

        <View className="mt-auto pt-10">
          <Text className="text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-circuit-placeholder">
            Step 01 complete · Ready to build
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
