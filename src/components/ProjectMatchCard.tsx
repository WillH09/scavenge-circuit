import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import type { MatchResult } from "../services/matchmakerEngine";
import { cardShadow, palette } from "../theme";
import { MakerLookupModal } from "./MakerLookupModal";

function getStatusColor(status: MatchResult["status"]) {
  switch (status) {
    case "100% Ready":
      return "text-circuit-accent-deep bg-circuit-accent-tint border-[#A7F3D0]";
    case "Almost Buildable":
      return "text-[#92400E] bg-circuit-solar-tint border-[#FCD34D]";
    case "Needs Parts":
      return "text-circuit-alert-deep bg-circuit-alert-tint border-[#FCA5A5]";
    default:
      return "text-circuit-muted bg-circuit-bg border-circuit-border";
  }
}

function getDifficultyStars(difficulty: number) {
  return Array.from({ length: 5 }, (_, i) => (
    <Ionicons
      key={i}
      name={i < difficulty ? "star" : "star-outline"}
      size={14}
      color={i < difficulty ? palette.solar : palette.border}
    />
  ));
}

function formatVerifiedCount(count: number) {
  if (count >= 1000) {
    return `${Math.floor(count / 1000)}k`;
  }
  return count.toString();
}

export function ProjectMatchCard({ match }: { match: MatchResult }) {
  const { project, matchPercentage, status, missingParts, ownedPartsCount, totalPartsCount } = match;
  const [selectedPart, setSelectedPart] = useState<string | null>(null);

  const showExpanded = missingParts.length > 0;

  return (
    <View
      className="rounded-2xl border border-circuit-border bg-circuit-panel overflow-hidden"
      style={cardShadow}
    >
      <View className="p-4">
        <View className="flex-row items-start justify-between gap-3 mb-3">
          <View className="flex-1">
            <Text className="text-lg font-black tracking-tight text-circuit-ink" numberOfLines={2}>
              {project.title}
            </Text>
            <Text className="mt-1 text-xs text-circuit-muted">By {project.author_id}</Text>
          </View>

          <View className="items-end gap-2">
            <View
              className={`rounded-full border px-3 py-1 ${getStatusColor(status)}`}
            >
              <Text className="text-xs font-bold uppercase tracking-wider">
                {status}
              </Text>
            </View>

            <Text className="text-xs text-circuit-muted">
              {matchPercentage}% Complete
            </Text>
          </View>
        </View>

        <View className="mt-3 flex-row items-center justify-between">
          <View className="flex-row items-center gap-1">
            {getDifficultyStars(project.difficulty_rating)}
            <Text className="ml-1 text-xs text-circuit-muted">Difficulty</Text>
          </View>

          <View className="flex-row items-center gap-1">
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={palette.accent}
            />
            <Text className="text-xs text-circuit-muted">
              {formatVerifiedCount(project.verified_count)} verified
            </Text>
          </View>
        </View>

        {status !== "100% Ready" && (
          <View className="mt-3 rounded-lg border border-circuit-border bg-circuit-bg p-2.5">
            <Text className="text-xs font-semibold text-circuit-ink">
              {status === "Almost Buildable"
                ? `Missing ${missingParts.length} component${missingParts.length !== 1 ? "s" : ""}`
                : `Needs ${totalPartsCount - ownedPartsCount} more part${totalPartsCount - ownedPartsCount !== 1 ? "s" : ""}`}
            </Text>
            <Text className="text-xs text-circuit-muted">
              {status !== "Almost Buildable" && status !== "Needs Parts" ? "Perfect!" : "Upgrade your inventory to get closer"}
            </Text>
          </View>
        )}
      </View>

      {showExpanded && (
        <View className="border-t border-circuit-border bg-circuit-bg/60 p-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-circuit-muted mb-1">
            Missing Components
          </Text>
          <Text className="mb-3 text-[10px] leading-4 text-circuit-placeholder">
            Tap Find Makers to search public inventories across the Part Swap
            Network.
          </Text>

          {missingParts.map((part, index) => (
            <View
              key={`${part.name}-${index}`}
              className="mb-2 rounded-lg border border-circuit-border bg-circuit-panel p-3"
            >
              <View className="flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-sm font-medium text-circuit-ink">
                    {part.name}
                  </Text>
                  <Text className="mt-0.5 text-[10px] uppercase tracking-wider text-circuit-muted">
                    Need x{part.qtyNeeded}
                  </Text>
                </View>

                <Pressable
                  accessibilityLabel={`Find makers with ${part.name}`}
                  accessibilityRole="button"
                  onPress={() => setSelectedPart(part.name)}
                  className="flex-row items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-circuit-accent-tint px-3 py-1.5"
                >
                  <Ionicons
                    name="people-outline"
                    size={13}
                    color={palette.accent}
                  />
                  <Text className="text-[9px] font-black uppercase tracking-wider text-circuit-accent-deep">
                    Find Makers
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}

          <View className="mt-3 rounded-full bg-circuit-accent py-2.5">
            <Text className="text-center text-xs font-black uppercase tracking-wider text-white">
              Pin to Scavenge Wishlist
            </Text>
          </View>
        </View>
      )}

      <MakerLookupModal
        key={selectedPart ?? "closed"}
        onClose={() => setSelectedPart(null)}
        partName={selectedPart ?? ""}
        visible={selectedPart !== null}
      />
    </View>
  );
}
