import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import type { HazardResult } from "../services/hazardRules";
import { palette } from "../theme";

type SafetyAlertBannerProps = {
  hazard: HazardResult;
};

export function SafetyAlertBanner({ hazard }: SafetyAlertBannerProps) {
  if (!hazard.isHazardous) {
    return null;
  }

  const isCritical = hazard.severity === "CRITICAL";

  // Hazards always use the loud alert red. Critical hazards go full-bleed red
  // for maximum urgency; high hazards stay on the soft red tint.
  if (isCritical) {
    return (
      <View
        accessibilityLiveRegion="assertive"
        accessibilityRole="alert"
        className="rounded-2xl border-2 border-circuit-alert bg-circuit-alert p-4"
      >
        <View className="flex-row items-start gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <Ionicons name="skull-outline" size={22} color="#FFFFFF" />
          </View>

          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-[9px] font-black uppercase tracking-[0.2em] text-white">
                Critical hazard
              </Text>
              <View className="h-1.5 w-1.5 rounded-full bg-white" />
            </View>

            <Text className="mt-1 text-sm font-black leading-5 text-white">
              {hazard.warningTitle}
            </Text>

            <Text className="mt-1.5 text-[11px] leading-4 text-[#FEE2E2]">
              {hazard.safetyInstructions}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      accessibilityLiveRegion="assertive"
      accessibilityRole="alert"
      className="rounded-2xl border-2 border-circuit-alert bg-circuit-alert-tint p-4"
    >
      <View className="flex-row items-start gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#FECACA]">
          <Ionicons name="warning" size={22} color={palette.alertDeep} />
        </View>

        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-[9px] font-black uppercase tracking-[0.2em] text-circuit-alert-deep">
              High hazard
            </Text>
            <View className="h-1.5 w-1.5 rounded-full bg-circuit-alert" />
          </View>

          <Text className="mt-1 text-sm font-black leading-5 text-[#7F1D1D]">
            {hazard.warningTitle}
          </Text>

          <Text className="mt-1.5 text-[11px] leading-4 text-[#991B1B]">
            {hazard.safetyInstructions}
          </Text>
        </View>
      </View>
    </View>
  );
}
