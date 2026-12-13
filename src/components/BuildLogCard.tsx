import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Image, Text, View } from "react-native";

import type { CommunityBuild } from "../services/communityService";
import { cardShadow, palette } from "../theme";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatCompletedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function initials(handle: string): string {
  const cleaned = handle.replace(/[^a-z0-9]/gi, "");
  return cleaned.slice(0, 2).toUpperCase() || "??";
}

function StarRating({ value }: { value: number }) {
  return (
    <View
      accessibilityLabel={`${value} out of 5 stars`}
      accessibilityRole="text"
      className="flex-row items-center gap-0.5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Ionicons
          key={index}
          color={index < value ? palette.solar : palette.border}
          name={index < value ? "star" : "star-outline"}
          size={13}
        />
      ))}
    </View>
  );
}

function DifficultyMeter({ value }: { value: number }) {
  return (
    <View
      accessibilityLabel={`Difficulty ${value} out of 5`}
      accessibilityRole="text"
      className="flex-row items-center gap-0.5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <View
          key={index}
          className={`h-1.5 w-2.5 rounded-full ${
            index < value ? "bg-circuit-accent" : "bg-circuit-border"
          }`}
        />
      ))}
    </View>
  );
}

function AuthorAvatar({ build }: { build: CommunityBuild }) {
  const [failed, setFailed] = useState(false);

  return (
    <View className="h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-circuit-border bg-circuit-accent-tint">
      <Text className="text-[10px] font-black text-circuit-accent-deep">
        {initials(build.authorHandle)}
      </Text>
      {build.authorAvatarUrl && !failed ? (
        <Image
          accessibilityIgnoresInvertColors
          className="absolute inset-0 h-full w-full"
          onError={() => setFailed(true)}
          source={{ uri: build.authorAvatarUrl }}
        />
      ) : null}
    </View>
  );
}

function SchematicThumbnail({ uri }: { uri: string | null }) {
  const [failed, setFailed] = useState(false);

  return (
    <View className="h-[84px] w-[84px] overflow-hidden rounded-xl border border-circuit-border bg-circuit-bg">
      <View className="absolute inset-0 items-center justify-center">
        <Ionicons name="image-outline" size={22} color={palette.placeholder} />
      </View>
      {uri && !failed ? (
        <Image
          accessibilityIgnoresInvertColors
          accessibilityLabel="Build schematic thumbnail"
          className="h-full w-full"
          onError={() => setFailed(true)}
          resizeMode="cover"
          source={{ uri }}
        />
      ) : null}
    </View>
  );
}

export function BuildLogCard({ build }: { build: CommunityBuild }) {
  const thumbnailUri = build.photoUrls[0] ?? build.schematicUrl;

  return (
    <View
      className="overflow-hidden rounded-2xl border border-circuit-border bg-circuit-panel"
      style={cardShadow}
    >
      <View className="p-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 flex-row items-center gap-2.5">
            <AuthorAvatar build={build} />

            <View className="flex-1">
              <View className="flex-row items-center gap-1.5">
                <Text
                  className="text-sm font-bold text-circuit-ink"
                  numberOfLines={1}
                >
                  @{build.authorHandle}
                </Text>
                {build.isLocal ? (
                  <View className="rounded-full bg-circuit-accent-tint px-1.5 py-0.5">
                    <Text className="text-[8px] font-black uppercase tracking-wider text-circuit-accent-deep">
                      You
                    </Text>
                  </View>
                ) : null}
              </View>

              <View className="mt-0.5 flex-row items-center gap-1.5">
                <Ionicons
                  name="calendar-outline"
                  size={11}
                  color={palette.placeholder}
                />
                <Text className="text-[10px] uppercase tracking-wider text-circuit-muted">
                  {formatCompletedAt(build.completedAt)}
                </Text>
              </View>
            </View>
          </View>

          <View className="items-end">
            <View className="flex-row items-center gap-1 rounded-full border border-[#A7F3D0] bg-circuit-accent-tint px-2.5 py-1">
              <Ionicons
                name="shield-checkmark"
                size={12}
                color={palette.accent}
              />
              <Text className="text-[9px] font-black uppercase tracking-wider text-circuit-accent-deep">
                It Worked!
              </Text>
            </View>
            <Text className="mt-1 text-[10px] font-semibold text-circuit-muted">
              {build.verifiedCount} verified
            </Text>
          </View>
        </View>

        <View className="mt-3 flex-row gap-3">
          <View className="flex-1">
            <Text
              className="text-base font-black tracking-tight text-circuit-ink"
              numberOfLines={2}
            >
              {build.projectTitle}
            </Text>

            <View className="mt-2 flex-row flex-wrap items-center gap-3">
              <View className="flex-row items-center gap-1.5">
                <StarRating value={build.ratingStars} />
                <Text className="text-[10px] font-bold text-circuit-muted">
                  {build.ratingStars > 0
                    ? `${build.ratingStars}/5`
                    : "Unrated"}
                </Text>
              </View>

              <View className="flex-row items-center gap-1.5">
                <Ionicons
                  name="construct-outline"
                  size={12}
                  color={palette.muted}
                />
                <Text className="text-[9px] font-bold uppercase tracking-wider text-circuit-muted">
                  Difficulty
                </Text>
                <DifficultyMeter value={build.difficultyVote} />
                <Text className="text-[10px] font-bold text-circuit-muted">
                  {build.difficultyVote > 0
                    ? `${build.difficultyVote}/5`
                    : "—"}
                </Text>
              </View>
            </View>

            {build.notes ? (
              <Text
                className="mt-2 text-xs leading-5 text-circuit-muted"
                numberOfLines={4}
              >
                {build.notes}
              </Text>
            ) : null}
          </View>

          <SchematicThumbnail uri={thumbnailUri} />
        </View>
      </View>
    </View>
  );
}
