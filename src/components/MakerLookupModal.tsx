import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { isSupabaseConfigured } from "../lib/supabase";
import type { PublicPartListing } from "../services/communityService";
import { searchPublicInventory } from "../services/communityService";
import { floatingShadow, palette } from "../theme";
import { MakerListingCard } from "./MakerListingCard";

type MakerLookupModalProps = {
  visible: boolean;
  partName: string;
  onClose: () => void;
};

export function MakerLookupModal({
  visible,
  partName,
  onClose,
}: MakerLookupModalProps) {
  const [query, setQuery] = useState(partName);
  const [results, setResults] = useState<PublicPartListing[]>([]);
  const [isLoading, setIsLoading] = useState(partName.trim().length > 0);
  const [error, setError] = useState<string | null>(null);

  function handleQueryChange(value: string) {
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
  }

  useEffect(() => {
    if (!visible) return;

    const trimmed = query.trim();
    if (!trimmed) return;

    let cancelled = false;

    const debounce = setTimeout(() => {
      searchPublicInventory(trimmed)
        .then((listings) => {
          if (cancelled) return;
          setResults(listings);
          setError(null);
        })
        .catch(() => {
          if (cancelled) return;
          setResults([]);
          setError("Could not reach the maker network. Check your connection.");
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(debounce);
    };
  }, [query, visible]);

  const resultLabel =
    results.length === 1 ? "1 maker has this part" : `${results.length} makers have this part`;

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-end bg-circuit-ink/50"
      >
        <View
          className="h-[86%] max-h-[720px] overflow-hidden rounded-t-3xl border-t border-circuit-border bg-circuit-panel"
          style={floatingShadow}
        >
          <SafeAreaView className="flex-1" edges={["bottom"]}>
            <View className="flex-row items-start justify-between gap-3 border-b border-circuit-border px-5 py-4">
              <View className="flex-1 flex-row items-start gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-circuit-accent-tint">
                  <Ionicons
                    name="people-outline"
                    size={20}
                    color={palette.accent}
                  />
                </View>

                <View className="flex-1">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-circuit-accent-deep">
                    Part Swap Network
                  </Text>
                  <Text
                    className="mt-1 text-xl font-black tracking-tight text-circuit-ink"
                    numberOfLines={2}
                  >
                    Find {partName}
                  </Text>
                  <Text className="mt-1 text-[11px] leading-4 text-circuit-muted">
                    Searching public inventories from makers across the
                    network.
                  </Text>
                </View>
              </View>

              <Pressable
                accessibilityLabel="Close maker lookup"
                accessibilityRole="button"
                onPress={onClose}
                className="h-9 w-9 items-center justify-center rounded-full border border-circuit-border bg-circuit-bg"
              >
                <Ionicons
                  name="close"
                  size={19}
                  color={palette.tabInactive}
                />
              </Pressable>
            </View>

            <View className="px-5 pt-4">
              <View className="rounded-2xl border border-circuit-border bg-circuit-bg px-3.5 py-3">
                <View className="flex-row items-center gap-2">
                  <Ionicons
                    name="search-outline"
                    size={16}
                    color={palette.accent}
                  />
                  <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    onChangeText={handleQueryChange}
                    placeholder="Search a part name or number..."
                    placeholderTextColor={palette.placeholder}
                    value={query}
                    className="flex-1 text-sm text-circuit-ink"
                  />
                  {query ? (
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={palette.tabInactive}
                      onPress={() => handleQueryChange("")}
                    />
                  ) : null}
                </View>
              </View>

              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
                  {isLoading ? "Scanning inventories" : resultLabel}
                </Text>
                <View className="flex-row items-center gap-1.5">
                  <View
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSupabaseConfigured
                        ? "bg-circuit-accent"
                        : "bg-circuit-solar"
                    }`}
                  />
                  <Text className="text-[9px] font-bold uppercase tracking-wider text-circuit-placeholder">
                    {isSupabaseConfigured ? "Live network" : "Demo network"}
                  </Text>
                </View>
              </View>
            </View>

            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <MakerListingCard listing={item} />}
              contentContainerClassName="flex-grow gap-3 px-5 pb-6 pt-4"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                isLoading ? (
                  <View className="flex-1 items-center justify-center py-12">
                    <ActivityIndicator color={palette.accent} />
                    <Text className="mt-3 text-xs text-circuit-muted">
                      Querying public maker inventories...
                    </Text>
                  </View>
                ) : error ? (
                  <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-alert/30 bg-circuit-alert-tint px-6 py-12">
                    <Ionicons
                      name="cloud-offline-outline"
                      size={28}
                      color={palette.alert}
                    />
                    <Text className="mt-3 text-center text-sm font-bold text-circuit-alert-deep">
                      Network unavailable
                    </Text>
                    <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-[#991B1B]">
                      {error}
                    </Text>
                  </View>
                ) : (
                  <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-border bg-circuit-bg px-6 py-12">
                    <Ionicons
                      name="hardware-chip-outline"
                      size={30}
                      color={palette.accent}
                    />
                    <Text className="mt-3 text-center text-sm font-bold text-circuit-ink">
                      No public listings found
                    </Text>
                    <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-circuit-muted">
                      Try a shorter part name, the bare part number, or a
                      category like “Modules”.
                    </Text>
                  </View>
                )
              }
            />

            <View className="border-t border-circuit-border px-5 py-3">
              <View className="flex-row items-center gap-2">
                <Ionicons
                  name="shield-checkmark-outline"
                  size={14}
                  color={palette.accent}
                />
                <Text className="flex-1 text-[10px] leading-4 text-circuit-placeholder">
                  Trades happen off-platform. Verify the part, payment, and
                  shipping terms with the maker before sending anything.
                </Text>
              </View>
            </View>
          </SafeAreaView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
