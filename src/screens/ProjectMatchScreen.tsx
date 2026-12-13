import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ProjectMatchCard } from "../components/ProjectMatchCard";
import { calculateProjectMatch } from "../services/matchmakerEngine";
import { useInventoryStore } from "../store/inventoryStore";
import { cardShadow, palette } from "../theme";
import type { Project } from "../types";

type FilterTab = "All" | "100% Ready" | "Almost Buildable (70-99%)" | "Wishlist";

const TAB_DATA: { key: FilterTab; label: string }[] = [
  { key: "All", label: "All" },
  { key: "100% Ready", label: "100% Ready" },
  { key: "Almost Buildable (70-99%)", label: "Almost Buildable" },
  { key: "Wishlist", label: "Wishlist" },
];

const DEMO_PROJECTS: Project[] = [
  {
    id: "project-crt-monitor",
    author_id: "user-123",
    title: "CRT Monitor Transformer Repair",
    description:
      "Rebuild a high-voltage flyback transformer for a legacy CRT monitor. Perfect for learning transformer winding and high-voltage safety.",
    difficulty_rating: 4,
    verified_count: 287,
    schema_url: null,
  },
  {
    id: "project-esp32-camera",
    author_id: "user-456",
    title: "ESP32 Camera Module",
    description:
      "Create a compact Wi-Fi camera using ESP32 and OV2640 module. Build includes housing, power management, and streaming interface.",
    difficulty_rating: 3,
    verified_count: 142,
    schema_url: null,
  },
  {
    id: "project-smart-irrigation",
    author_id: "user-789",
    title: "Smart Garden Irrigation",
    description:
      "IoT-based automatic watering system with soil moisture sensors, weather integration, and mobile app control.",
    difficulty_rating: 2,
    verified_count: 98,
    schema_url: null,
  },
];

export function ProjectMatchScreen() {
  const items = useInventoryStore((state) => state.items);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("All");

  const computedMatches = useMemo(() => {
    return DEMO_PROJECTS.map((project) => calculateProjectMatch(items, project));
  }, [items]);

  const filteredMatches = useMemo(() => {
    let result = computedMatches.filter((match) => {
      if (activeTab === "All") return true;
      if (activeTab === "100% Ready") return match.status === "100% Ready";
      if (activeTab === "Almost Buildable (70-99%)") return match.status === "Almost Buildable";
      if (activeTab === "Wishlist") return match.missingParts.length > 0;
      return true;
    });

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (match) =>
          match.project.title.toLowerCase().includes(query) ||
          match.project.description?.toLowerCase().includes(query),
      );
    }

    return result.sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [computedMatches, activeTab, searchQuery]);

  const getTabCounts = () => {
    const counts = { All: DEMO_PROJECTS.length, "100% Ready": 0, "Almost Buildable (70-99%)": 0, Wishlist: 0 };
    computedMatches.forEach((match) => {
      if (match.status === "100% Ready") counts["100% Ready"]++;
      if (match.status === "Almost Buildable") counts["Almost Buildable (70-99%)"]++;
      if (match.missingParts.length > 0) counts.Wishlist++;
    });
    return counts;
  };

  const tabCounts = getTabCounts();

  return (
    <SafeAreaView className="flex-1 bg-circuit-bg" edges={["top"]}>
      <View className="px-5 pt-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-[0.28em] text-circuit-accent-deep">
              Project Matcher
            </Text>
            <Text className="mt-1 text-3xl font-black tracking-tight text-circuit-ink">
              Buildable Projects
            </Text>
            <Text className="mt-1 text-xs text-circuit-muted">
              {filteredMatches.length} of {DEMO_PROJECTS.length} projects match your inventory
            </Text>
          </View>
        </View>
      </View>

      <View className="mt-4 px-5">
        <View
          className="rounded-2xl border border-circuit-border bg-circuit-panel p-4"
          style={cardShadow}
        >
          <View className="flex-row items-center gap-2">
            <Ionicons name="search-outline" size={16} color={palette.accent} />
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSearchQuery}
              placeholder="Search blueprints or components..."
              placeholderTextColor={palette.placeholder}
              value={searchQuery}
              className="flex-1 text-sm text-circuit-ink"
            />
            {searchQuery ? (
              <Ionicons
                name="close-circle"
                size={18}
                color={palette.tabInactive}
                onPress={() => setSearchQuery("")}
              />
            ) : null}
          </View>
        </View>
      </View>

      <View className="mt-2 px-5">
        <View className="flex-row items-center gap-1">
          {TAB_DATA.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <Pressable
                key={tab.key}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveTab(tab.key)}
                className={`rounded-full border px-3.5 py-2 ${isActive ? "border-circuit-accent bg-circuit-accent" : "border-circuit-border bg-circuit-panel"}`}
              >
                <Text className={`text-[11px] font-bold uppercase tracking-wider ${isActive ? "text-white" : "text-circuit-muted"}`}>
                  {tab.label} <Text className="text-xs">({tabCounts[tab.key]})</Text>
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredMatches}
        keyExtractor={(item) => item.project.id}
        renderItem={({ item }) => <ProjectMatchCard match={item} />}
        contentContainerClassName="flex-grow pb-8 pt-4"
        ItemSeparatorComponent={() => <View className="h-3" />}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
ListEmptyComponent={
          <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-border bg-circuit-panel px-6 py-12">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-circuit-accent-tint">
              <Ionicons name="film-outline" size={26} color={palette.accent} />
            </View>

            <Text className="mt-4 text-center text-base font-bold text-circuit-ink">
              No matching projects found
            </Text>

            <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-circuit-muted">
              Try adjusting your inventory or search terms
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (activeTab === "Wishlist") {
                  // Add to wishlist logic would go here
                }
              }}
              className="mt-5 rounded-full bg-circuit-accent px-4 py-2.5"
            >
              <Text className="text-xs font-bold uppercase tracking-wider text-white">
                Import from Wishlist
              </Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}
