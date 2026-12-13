import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BuildLogCard } from "../components/BuildLogCard";
import { MakerListingCard } from "../components/MakerListingCard";
import { SubmitBuildLogModal } from "../components/SubmitBuildLogModal";
import { isSupabaseConfigured } from "../lib/supabase";
import {
  COMMUNITY_PROJECT_OPTIONS,
  fetchCommunityBuilds,
  searchPublicInventory,
  type CommunityBuild,
  type NewCommunityBuildInput,
  type PublicPartListing,
} from "../services/communityService";
import { cardShadow, palette } from "../theme";

type FeedTab = "builds" | "swap";

const FEED_TABS: {
  key: FeedTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    key: "builds",
    label: "Community Builds",
    icon: "construct-outline",
    activeIcon: "construct",
  },
  {
    key: "swap",
    label: "Part Swap Network",
    icon: "swap-horizontal-outline",
    activeIcon: "swap-horizontal",
  },
];

const QUICK_SEARCHES = ["ESP32", "Flyback", "MOSFET", "LM7805"];

export function CommunityFeedScreen() {
  const [activeTab, setActiveTab] = useState<FeedTab>("builds");

  const [builds, setBuilds] = useState<CommunityBuild[]>([]);
  const [isLoadingBuilds, setIsLoadingBuilds] = useState(true);
  const [buildError, setBuildError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const [swapQuery, setSwapQuery] = useState("");
  const [swapResults, setSwapResults] = useState<PublicPartListing[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [swapError, setSwapError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [swapReloadToken, setSwapReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchCommunityBuilds()
      .then((data) => {
        if (cancelled) return;
        setBuilds(data);
        setBuildError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setBuildError("Could not load the community build feed.");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBuilds(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  useEffect(() => {
    if (activeTab !== "swap") return;

    const trimmed = swapQuery.trim();
    if (!trimmed) return;

    let cancelled = false;

    const debounce = setTimeout(() => {
      searchPublicInventory(trimmed)
        .then((listings) => {
          if (cancelled) return;
          setSwapResults(listings);
          setSwapError(null);
          setHasSearched(true);
        })
        .catch(() => {
          if (cancelled) return;
          setSwapResults([]);
          setSwapError("Could not reach the part swap network.");
          setHasSearched(true);
        })
        .finally(() => {
          if (!cancelled) setIsSearching(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(debounce);
    };
  }, [activeTab, swapQuery, swapReloadToken]);

  function handleSwapQueryChange(value: string) {
    setSwapQuery(value);

    if (!value.trim()) {
      setSwapResults([]);
      setSwapError(null);
      setHasSearched(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
  }

  function handleReloadBuilds() {
    setIsLoadingBuilds(true);
    setBuildError(null);
    setReloadToken((token) => token + 1);
  }

  function handleRetrySwap() {
    setIsSearching(true);
    setSwapError(null);
    setSwapReloadToken((token) => token + 1);
  }

  function handleSubmitBuild(input: NewCommunityBuildInput) {
    const build: CommunityBuild = {
      id: `local-build-${Date.now().toString(36)}`,
      projectId: input.project.id,
      projectTitle: input.project.title,
      authorHandle: "you",
      authorAvatarUrl: null,
      completedAt: new Date().toISOString(),
      ratingStars: input.ratingStars,
      difficultyVote: input.difficultyVote,
      verifiedCount: 1,
      notes:
        input.notes || "Build completed and verified at the workbench.",
      schematicUrl: null,
      photoUrls: input.photoUrls,
      isLocal: true,
    };

    setBuilds((current) => [build, ...current]);
  }

  const swapResultLabel = isSearching
    ? "Searching public inventories"
    : hasSearched
      ? swapResults.length === 1
        ? "1 public listing found"
        : `${swapResults.length} public listings found`
      : "Search every public maker inventory";

  return (
    <SafeAreaView className="flex-1 bg-circuit-bg" edges={["top"]}>
      <View className="px-5 pt-4">
        <Text className="text-[10px] font-bold uppercase tracking-[0.28em] text-circuit-accent-deep">
          Community Exchange
        </Text>
        <Text className="mt-1 text-3xl font-black tracking-tight text-circuit-ink">
          Build Feed
        </Text>
        <Text className="mt-1 text-xs text-circuit-muted">
          {activeTab === "builds"
            ? "Ratings, notes, and verified builds from the bench"
            : "Search public maker inventories across the network"}
        </Text>
      </View>

      <View className="mt-4 px-5">
        <View
          className="flex-row rounded-2xl border border-circuit-border bg-circuit-panel p-1"
          style={cardShadow}
        >
          {FEED_TABS.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveTab(tab.key)}
                className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 ${
                  isActive ? "bg-circuit-accent" : "bg-transparent"
                }`}
              >
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={15}
                  color={isActive ? palette.panel : palette.tabInactive}
                />
                <Text
                  className={`text-[10px] font-black uppercase tracking-wider ${
                    isActive ? "text-white" : "text-circuit-muted"
                  }`}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {activeTab === "builds" ? (
        <View className="flex-1 px-5">
          <View className="mb-3 mt-4 flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
                Recent build logs
              </Text>
              <Text className="mt-0.5 text-xs text-circuit-placeholder">
                {isLoadingBuilds
                  ? "Loading community proofs..."
                  : `${builds.length} completed build${builds.length === 1 ? "" : "s"}`}
              </Text>
            </View>

            <Pressable
              accessibilityLabel="Submit Build Log"
              accessibilityRole="button"
              onPress={() => setIsSubmitOpen(true)}
              className="flex-row items-center gap-1.5 rounded-full bg-circuit-accent px-3.5 py-2.5"
              style={cardShadow}
            >
              <Ionicons name="add" size={15} color={palette.panel} />
              <Text className="text-[10px] font-black uppercase tracking-wider text-white">
                Submit Build Log
              </Text>
            </Pressable>
          </View>

          {isLoadingBuilds ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={palette.accent} />
              <Text className="mt-3 text-xs text-circuit-muted">
                Loading build logs...
              </Text>
            </View>
          ) : buildError ? (
            <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-alert/30 bg-circuit-alert-tint px-6 py-12">
              <Ionicons
                name="cloud-offline-outline"
                size={30}
                color={palette.alert}
              />
              <Text className="mt-3 text-center text-sm font-bold text-circuit-alert-deep">
                Feed unavailable
              </Text>
              <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-[#991B1B]">
                {buildError}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={handleReloadBuilds}
                className="mt-5 rounded-full bg-circuit-accent px-4 py-2.5"
              >
                <Text className="text-xs font-bold uppercase tracking-wider text-white">
                  Retry
                </Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              data={builds}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <BuildLogCard build={item} />}
              contentContainerClassName="flex-grow gap-3 pb-8"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-border bg-circuit-panel px-6 py-12">
                  <View className="h-14 w-14 items-center justify-center rounded-2xl bg-circuit-accent-tint">
                    <Ionicons
                      name="construct-outline"
                      size={26}
                      color={palette.accent}
                    />
                  </View>
                  <Text className="mt-4 text-center text-base font-bold text-circuit-ink">
                    No build logs yet
                  </Text>
                  <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-circuit-muted">
                    Finish a project and post the first verified build for the
                    community.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setIsSubmitOpen(true)}
                    className="mt-5 rounded-full bg-circuit-accent px-4 py-2.5"
                  >
                    <Text className="text-xs font-bold uppercase tracking-wider text-white">
                      Submit Build Log
                    </Text>
                  </Pressable>
                </View>
              }
            />
          )}
        </View>
      ) : (
        <View className="flex-1 px-5">
          <View
            className="mt-4 rounded-2xl border border-circuit-border bg-circuit-panel p-4"
            style={cardShadow}
          >
            <View className="flex-row items-center gap-2">
              <Ionicons name="search-outline" size={16} color={palette.accent} />
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={handleSwapQueryChange}
                placeholder="Part number or component name..."
                placeholderTextColor={palette.placeholder}
                value={swapQuery}
                className="flex-1 text-sm text-circuit-ink"
              />
              {isSearching ? (
                <ActivityIndicator size="small" color={palette.accent} />
              ) : swapQuery ? (
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={palette.tabInactive}
                  onPress={() => handleSwapQueryChange("")}
                />
              ) : null}
            </View>
          </View>

          <View className="mt-3 flex-row items-center justify-between">
            <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
              {swapResultLabel}
            </Text>
            <View className="flex-row items-center gap-1.5">
              <View
                className={`h-1.5 w-1.5 rounded-full ${
                  isSupabaseConfigured ? "bg-circuit-accent" : "bg-circuit-solar"
                }`}
              />
              <Text className="text-[9px] font-bold uppercase tracking-wider text-circuit-placeholder">
                {isSupabaseConfigured ? "Live network" : "Demo network"}
              </Text>
            </View>
          </View>

          {!swapQuery.trim() ? (
            <View className="mt-2 flex-row flex-wrap gap-2">
              {QUICK_SEARCHES.map((term) => (
                <Pressable
                  key={term}
                  accessibilityLabel={`Search for ${term}`}
                  accessibilityRole="button"
                  onPress={() => handleSwapQueryChange(term)}
                  className="rounded-full border border-circuit-border bg-circuit-panel px-3 py-1.5"
                >
                  <Text className="text-[10px] font-bold uppercase tracking-wider text-circuit-muted">
                    {term}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <FlatList
            data={swapResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MakerListingCard listing={item} />}
            contentContainerClassName="flex-grow gap-3 pb-8 pt-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              isSearching ? (
                <View className="flex-1 items-center justify-center py-12">
                  <ActivityIndicator color={palette.accent} />
                  <Text className="mt-3 text-xs text-circuit-muted">
                    Searching maker inventories...
                  </Text>
                </View>
              ) : swapError ? (
                <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-alert/30 bg-circuit-alert-tint px-6 py-12">
                  <Ionicons
                    name="cloud-offline-outline"
                    size={30}
                    color={palette.alert}
                  />
                  <Text className="mt-3 text-center text-sm font-bold text-circuit-alert-deep">
                    Network unavailable
                  </Text>
                  <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-[#991B1B]">
                    {swapError}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleRetrySwap}
                    className="mt-5 rounded-full bg-circuit-accent px-4 py-2.5"
                  >
                    <Text className="text-xs font-bold uppercase tracking-wider text-white">
                      Retry search
                    </Text>
                  </Pressable>
                </View>
              ) : hasSearched ? (
                <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-border bg-circuit-panel px-6 py-12">
                  <View className="h-14 w-14 items-center justify-center rounded-2xl bg-circuit-accent-tint">
                    <Ionicons
                      name="hardware-chip-outline"
                      size={26}
                      color={palette.accent}
                    />
                  </View>
                  <Text className="mt-4 text-center text-base font-bold text-circuit-ink">
                    No public listings found
                  </Text>
                  <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-circuit-muted">
                    Try a bare part number, a shorter name, or a category like
                    “Modules”.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleSwapQueryChange("")}
                    className="mt-5 rounded-full bg-circuit-accent px-4 py-2.5"
                  >
                    <Text className="text-xs font-bold uppercase tracking-wider text-white">
                      Clear search
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-border bg-circuit-panel px-6 py-12">
                  <View className="h-14 w-14 items-center justify-center rounded-2xl bg-circuit-accent-tint">
                    <Ionicons
                      name="swap-horizontal"
                      size={26}
                      color={palette.accent}
                    />
                  </View>
                  <Text className="mt-4 text-center text-base font-bold text-circuit-ink">
                    Search the Part Swap Network
                  </Text>
                  <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-circuit-muted">
                    Enter a part number or component name to instantly query
                    every public maker inventory.
                  </Text>
                </View>
              )
            }
          />
        </View>
      )}

      {isSubmitOpen ? (
        <SubmitBuildLogModal
          onClose={() => setIsSubmitOpen(false)}
          onSubmit={handleSubmitBuild}
          projects={COMMUNITY_PROJECT_OPTIONS}
          visible
        />
      ) : null}
    </SafeAreaView>
  );
}
