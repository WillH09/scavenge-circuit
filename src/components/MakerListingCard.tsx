import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Image, Linking, Pressable, Text, View } from "react-native";

import type {
  PublicPartListing,
  TradePlatform,
} from "../services/communityService";
import { parseTradeLinks } from "../services/communityService";
import { cardShadow, palette } from "../theme";
import type { Json } from "../types";

const PLATFORM_ICONS: Record<
  TradePlatform,
  keyof typeof Ionicons.glyphMap
> = {
  facebook: "logo-facebook",
  discord: "logo-discord",
  ebay: "pricetag-outline",
  web: "open-outline",
};

function formatSpecsSummary(specs: Json): string {
  if (specs === null) return "No spec notes";
  if (typeof specs === "string") return specs.trim() || "No spec notes";
  if (typeof specs === "number" || typeof specs === "boolean") {
    return String(specs);
  }
  if (Array.isArray(specs)) {
    return specs.length > 0 ? `${specs.length} spec entries` : "No spec notes";
  }

  const entries: string[] = [];
  for (const [key, value] of Object.entries(specs)) {
    if (
      value === null ||
      value === undefined ||
      typeof value === "object"
    ) {
      continue;
    }
    entries.push(`${key.replace(/_/g, " ")}: ${String(value)}`);
    if (entries.length >= 3) break;
  }

  return entries.length > 0 ? entries.join(" · ") : "No spec notes";
}

function initials(handle: string): string {
  const cleaned = handle.replace(/[^a-z0-9]/gi, "");
  return cleaned.slice(0, 2).toUpperCase() || "??";
}

function MakerAvatar({ maker }: { maker: PublicPartListing["maker"] }) {
  const [failed, setFailed] = useState(false);

  return (
    <View className="h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-circuit-border bg-circuit-accent-tint">
      <Text className="text-[10px] font-black text-circuit-accent-deep">
        {initials(maker.handle)}
      </Text>
      {maker.avatarUrl && !failed ? (
        <Image
          accessibilityIgnoresInvertColors
          className="absolute inset-0 h-full w-full"
          onError={() => setFailed(true)}
          source={{ uri: maker.avatarUrl }}
        />
      ) : null}
    </View>
  );
}

function openTradeLink(url: string) {
  void Linking.openURL(url).catch(() => {
    // External apps can be unavailable (simulators, restricted devices). The
    // button stays tappable so the user can retry after installing the app.
  });
}

export function MakerListingCard({
  listing,
}: {
  listing: PublicPartListing;
}) {
  const tradeLinks = parseTradeLinks(listing.maker.bioTradeLink);

  return (
    <View
      className="rounded-2xl border border-circuit-border bg-circuit-panel p-4"
      style={cardShadow}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 flex-row items-center gap-2.5">
          <MakerAvatar maker={listing.maker} />

          <View className="flex-1">
            <Text
              className="text-sm font-bold text-circuit-ink"
              numberOfLines={1}
            >
              @{listing.maker.handle}
            </Text>
            <Text
              className="mt-0.5 text-[10px] uppercase tracking-wider text-circuit-muted"
              numberOfLines={1}
            >
              {listing.category} · Public maker
            </Text>
          </View>
        </View>

        <View className="rounded-full border border-[#A7F3D0] bg-circuit-accent-tint px-2.5 py-1">
          <Text className="text-[10px] font-black uppercase tracking-wider text-circuit-accent-deep">
            {listing.quantity} available
          </Text>
        </View>
      </View>

      <Text
        className="mt-3 text-base font-black tracking-tight text-circuit-ink"
        numberOfLines={2}
      >
        {listing.componentName}
      </Text>

      <Text
        className="mt-1 text-xs leading-5 text-circuit-muted"
        numberOfLines={2}
      >
        {formatSpecsSummary(listing.specs)}
      </Text>

      {tradeLinks.length > 0 ? (
        <View className="mt-3 flex-row flex-wrap gap-2">
          {tradeLinks.map((link) => (
            <Pressable
              key={link.url}
              accessibilityLabel={`Contact ${listing.maker.handle} on ${link.label}`}
              accessibilityRole="link"
              onPress={() => openTradeLink(link.url)}
              className="flex-row items-center gap-1.5 rounded-full border border-circuit-border bg-circuit-bg px-3 py-2"
            >
              <Ionicons
                name={PLATFORM_ICONS[link.platform]}
                size={14}
                color={palette.accent}
              />
              <Text className="text-[10px] font-bold uppercase tracking-wider text-circuit-ink">
                {link.label}
              </Text>
              <Ionicons
                name="open-outline"
                size={11}
                color={palette.placeholder}
              />
            </Pressable>
          ))}
        </View>
      ) : (
        <View className="mt-3 flex-row items-center gap-1.5">
          <Ionicons name="link-outline" size={13} color={palette.placeholder} />
          <Text className="text-[10px] text-circuit-placeholder">
            No external trade link shared
          </Text>
        </View>
      )}
    </View>
  );
}
