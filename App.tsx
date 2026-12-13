import "./global.css";

import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppTabs } from "./src/navigation/AppTabs";
import { palette } from "./src/theme";

export default function App() {
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: palette.bg }}>
        <StatusBar style="dark" />
        <AppTabs />
      </View>
    </SafeAreaProvider>
  );
}
