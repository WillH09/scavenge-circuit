import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { JunkDrawerScreen } from "../screens/JunkDrawerScreen";
import { ScannerScreen } from "../screens/ScannerScreen";
import { ProjectMatchScreen } from "../screens/ProjectMatchScreen";
import { CommunityFeedScreen } from "../screens/CommunityFeedScreen";
import { floatingShadow, palette } from "../theme";

type TabKey = "inventory" | "scanner" | "projects" | "community";

type TabDefinition = {
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
};

const TABS: TabDefinition[] = [
  {
    key: "inventory",
    label: "Junk Drawer",
    icon: "cube-outline",
    activeIcon: "cube",
  },
  {
    key: "scanner",
    label: "Scanner",
    icon: "scan-outline",
    activeIcon: "scan",
  },
  {
    key: "projects",
    label: "Projects",
    icon: "construct-outline",
    activeIcon: "construct",
  },
  {
    key: "community",
    label: "Community",
    icon: "people-outline",
    activeIcon: "people",
  },
];

export function AppTabs() {
  const [activeTab, setActiveTab] = useState<TabKey>("inventory");
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-circuit-bg">
      <View className="flex-1">
        {activeTab === "inventory" ? (
          <JunkDrawerScreen />
        ) : activeTab === "scanner" ? (
          <ScannerScreen />
        ) : activeTab === "projects" ? (
          <ProjectMatchScreen />
        ) : (
          <CommunityFeedScreen />
        )}
      </View>

      <View
        className="border-t border-circuit-border bg-circuit-panel"
        style={[floatingShadow, { paddingBottom: Math.max(insets.bottom, 8) }]}
      >
        <View className="flex-row items-center px-6 pt-2">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveTab(tab.key)}
                className="flex-1 items-center gap-1 py-1.5"
              >
                <Ionicons
                  name={isActive ? tab.activeIcon : tab.icon}
                  size={21}
                  color={isActive ? palette.accent : palette.tabInactive}
                />
                <Text
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    isActive ? "text-circuit-accent" : "text-circuit-tab-inactive"
                  }`}
                >
                  {tab.label}
                </Text>
                <View
                  className={`h-1 w-1 rounded-full ${
                    isActive ? "bg-circuit-accent" : "bg-transparent"
                  }`}
                />
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
