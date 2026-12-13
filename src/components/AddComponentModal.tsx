import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  INVENTORY_CATEGORIES,
  type InventoryCategory,
  type InventoryItemInput,
} from "../store/inventoryStore";
import { floatingShadow, palette } from "../theme";
import type { Json } from "../types";

type AddComponentModalProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: InventoryItemInput) => void;
};

const DEFAULT_CATEGORY: InventoryCategory = "Discrete";

function parseSpecs(value: string): Json {
  const trimmed = value.trim();
  if (!trimmed) return {};

  try {
    return JSON.parse(trimmed) as Json;
  } catch {
    return { notes: trimmed };
  }
}

export function AddComponentModal({
  visible,
  onClose,
  onSubmit,
}: AddComponentModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] =
    useState<InventoryCategory>(DEFAULT_CATEGORY);
  const [qtyText, setQtyText] = useState("1");
  const [specsText, setSpecsText] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setName("");
    setCategory(DEFAULT_CATEGORY);
    setQtyText("1");
    setSpecsText("");
    setIsPublic(false);
    setError(null);
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleSubmit() {
    const trimmedName = name.trim();
    const qty = Number(qtyText);

    if (!trimmedName) {
      setError("Give the component a name.");
      return;
    }

    if (!Number.isInteger(qty) || qty < 1) {
      setError("Quantity must be a whole number of at least 1.");
      return;
    }

    onSubmit({
      component_name: trimmedName,
      category,
      qty,
      specs: parseSpecs(specsText),
      is_public: isPublic,
    });
    handleClose();
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={handleClose}
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-end bg-circuit-ink/50"
      >
        <View
          className="h-[88%] max-h-[640px] overflow-hidden rounded-t-3xl border-t border-circuit-border bg-circuit-panel"
          style={floatingShadow}
        >
          <SafeAreaView className="flex-1" edges={["bottom"]}>
            <View className="flex-row items-center justify-between border-b border-circuit-border px-5 py-4">
              <View className="flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-circuit-accent-deep">
                  New component
                </Text>
                <Text className="mt-1 text-xl font-black tracking-tight text-circuit-ink">
                  Add to Junk Drawer
                </Text>
              </View>

              <Pressable
                accessibilityLabel="Close add component form"
                accessibilityRole="button"
                onPress={handleClose}
                className="h-9 w-9 items-center justify-center rounded-full border border-circuit-border bg-circuit-bg"
              >
                <Ionicons
                  name="close"
                  size={19}
                  color={palette.tabInactive}
                />
              </Pressable>
            </View>

            <ScrollView
              className="flex-1 px-5"
              contentContainerClassName="gap-4 pb-6 pt-5"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View>
                <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                  Component name
                </Text>
                <TextInput
                  autoCapitalize="words"
                  onChangeText={setName}
                  placeholder="e.g. IRFZ44N MOSFET"
                  placeholderTextColor={palette.placeholder}
                  value={name}
                  className="mt-2 rounded-xl border border-circuit-border bg-circuit-bg px-3.5 py-3 text-sm text-circuit-ink"
                />
              </View>

              <View>
                <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                  Category
                </Text>
                <View className="mt-2 flex-row flex-wrap gap-2">
                  {INVENTORY_CATEGORIES.map((option) => {
                    const isActive = category === option;

                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="button"
                        onPress={() => setCategory(option)}
                        className={`rounded-full border px-3 py-1.5 ${
                          isActive
                            ? "border-circuit-accent bg-circuit-accent"
                            : "border-circuit-border bg-circuit-bg"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            isActive ? "text-white" : "text-circuit-muted"
                          }`}
                        >
                          {option}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View>
                <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                  Quantity
                </Text>
                <TextInput
                  keyboardType="number-pad"
                  onChangeText={setQtyText}
                  placeholder="1"
                  placeholderTextColor={palette.placeholder}
                  value={qtyText}
                  className="mt-2 rounded-xl border border-circuit-border bg-circuit-bg px-3.5 py-3 text-sm text-circuit-ink"
                />
              </View>

              <View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                    Specs
                  </Text>
                  <Text className="text-[9px] uppercase tracking-wider text-circuit-placeholder">
                    JSON or plain notes
                  </Text>
                </View>
                <TextInput
                  multiline
                  numberOfLines={4}
                  onChangeText={setSpecsText}
                  placeholder='{"package":"TO-220","notes":"Pulled from a PSU"}'
                  placeholderTextColor={palette.placeholder}
                  textAlignVertical="top"
                  value={specsText}
                  className="mt-2 min-h-[88px] rounded-xl border border-circuit-border bg-circuit-bg px-3.5 py-3 text-sm text-circuit-ink"
                />
              </View>

              <View className="flex-row items-center justify-between rounded-2xl border border-circuit-border bg-circuit-bg px-4 py-3.5">
                <View className="flex-1 pr-3">
                  <Text className="text-sm font-semibold text-circuit-ink">
                    List on public trade board
                  </Text>
                  <Text className="mt-0.5 text-[11px] leading-4 text-circuit-muted">
                    Other builders can see this component and your external
                    trade link.
                  </Text>
                </View>

                <Switch
                  accessibilityLabel="Toggle public visibility for new component"
                  ios_backgroundColor={palette.border}
                  onValueChange={setIsPublic}
                  thumbColor={palette.panel}
                  trackColor={{ false: palette.border, true: palette.accent }}
                  value={isPublic}
                />
              </View>

              {error ? (
                <Text className="text-xs font-semibold text-circuit-alert-deep">
                  {error}
                </Text>
              ) : null}

              <Pressable
                accessibilityRole="button"
                onPress={handleSubmit}
                className="mt-1 flex-row items-center justify-center gap-2 rounded-xl bg-circuit-accent px-4 py-3.5"
              >
                <Ionicons name="add" size={18} color={palette.panel} />
                <Text className="text-sm font-black uppercase tracking-wider text-white">
                  Add component
                </Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
