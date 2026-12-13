import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AddComponentModal } from "../components/AddComponentModal";
import { InventoryItemCard } from "../components/InventoryItemCard";
import { useInventoryStore } from "../store/inventoryStore";
import { cardShadow, palette } from "../theme";
import type { InventoryItem } from "../types";

const CATEGORY_FILTERS = ["All", "Discrete", "ICs", "Modules"] as const;

type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

export function JunkDrawerScreen() {
  const items = useInventoryStore((state) => state.items);
  const bioTradeLink = useInventoryStore((state) => state.bioTradeLink);
  const setBioTradeLink = useInventoryStore((state) => state.setBioTradeLink);
  const addItem = useInventoryStore((state) => state.addItem);
  const deleteItem = useInventoryStore((state) => state.deleteItem);
  const updateQuantity = useInventoryStore((state) => state.updateQuantity);
  const toggleVisibility = useInventoryStore(
    (state) => state.toggleVisibility,
  );

  const [filter, setFilter] = useState<CategoryFilter>("All");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const filteredItems = useMemo(
    () =>
      filter === "All"
        ? items
        : items.filter((item) => item.category === filter),
    [filter, items],
  );

  const publicCount = useMemo(
    () => items.filter((item) => item.is_public).length,
    [items],
  );

  function handleDelete(item: InventoryItem) {
    Alert.alert(
      "Delete component?",
      `Remove ${item.component_name} from your Junk Drawer?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteItem(item.id),
        },
      ],
    );
  }

  const isEmpty = items.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-circuit-bg" edges={["top"]}>
      <View className="flex-1 px-5 pt-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-[0.28em] text-circuit-accent-deep">
              Virtual Inventory
            </Text>
            <Text className="mt-1 text-3xl font-black tracking-tight text-circuit-ink">
              Junk Drawer
            </Text>
            <Text className="mt-1 text-xs text-circuit-muted">
              {items.length} components · {publicCount} trade visible
            </Text>
          </View>

          <Pressable
            accessibilityLabel="Add component"
            accessibilityRole="button"
            onPress={() => setIsAddOpen(true)}
            className="mt-1 flex-row items-center gap-1.5 rounded-full bg-circuit-accent px-3.5 py-2.5"
            style={cardShadow}
          >
            <Ionicons name="add" size={16} color={palette.panel} />
            <Text className="text-[11px] font-black uppercase tracking-wider text-white">
              Add
            </Text>
          </Pressable>
        </View>

        <View
          className="mt-5 rounded-2xl border border-circuit-border bg-circuit-panel p-4"
          style={cardShadow}
        >
          <View className="flex-row items-center gap-2">
            <Ionicons name="link-outline" size={15} color={palette.accent} />
            <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
              External trade link
            </Text>
          </View>

          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setBioTradeLink}
            placeholder="Facebook Marketplace URL or Discord handle"
            placeholderTextColor={palette.placeholder}
            value={bioTradeLink}
            className="mt-3 rounded-xl border border-circuit-border bg-circuit-bg px-3.5 py-3 text-sm text-circuit-ink"
          />

          <Text className="mt-2 text-[10px] leading-4 text-circuit-placeholder">
            Shown on public inventory so other builders can reach you.
          </Text>
        </View>

        <View className="mt-5 flex-row items-center justify-between">
          <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
            Filter
          </Text>
          <Text className="text-[10px] text-circuit-placeholder">
            {filteredItems.length} shown
          </Text>
        </View>

        <View className="mt-2 flex-row flex-wrap gap-2">
          {CATEGORY_FILTERS.map((option) => {
            const isActive = filter === option;

            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                onPress={() => setFilter(option)}
                className={`rounded-full border px-3.5 py-2 ${
                  isActive
                    ? "border-circuit-accent bg-circuit-accent"
                    : "border-circuit-border bg-circuit-panel"
                }`}
              >
                <Text
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isActive ? "text-white" : "text-circuit-muted"
                  }`}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <InventoryItemCard
              item={item}
              onDecrement={() => updateQuantity(item.id, item.qty - 1)}
              onDelete={() => handleDelete(item)}
              onIncrement={() => updateQuantity(item.id, item.qty + 1)}
              onToggleVisibility={() => toggleVisibility(item.id)}
            />
          )}
          contentContainerClassName="flex-grow pb-8 pt-4"
          ItemSeparatorComponent={() => <View className="h-3" />}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-circuit-border bg-circuit-panel px-6 py-12">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-circuit-accent-tint">
                <Ionicons
                  name={isEmpty ? "cube-outline" : "filter-outline"}
                  size={26}
                  color={palette.accent}
                />
              </View>

              <Text className="mt-4 text-center text-base font-bold text-circuit-ink">
                {isEmpty
                  ? "Your Junk Drawer is empty!"
                  : "No components in this category"}
              </Text>
              <Text className="mt-2 max-w-[30ch] text-center text-xs leading-5 text-circuit-muted">
                {isEmpty
                  ? "Scan some e-waste to populate it."
                  : "Try another filter or add a new component."}
              </Text>

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  if (isEmpty) {
                    setIsAddOpen(true);
                  } else {
                    setFilter("All");
                  }
                }}
                className="mt-5 rounded-full bg-circuit-accent px-4 py-2.5"
              >
                <Text className="text-xs font-bold uppercase tracking-wider text-white">
                  {isEmpty ? "Add first component" : "Show all"}
                </Text>
              </Pressable>
            </View>
          }
        />
      </View>

      <AddComponentModal
        onClose={() => setIsAddOpen(false)}
        onSubmit={addItem}
        visible={isAddOpen}
      />
    </SafeAreaView>
  );
}
