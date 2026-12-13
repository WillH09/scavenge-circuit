import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SafetyAlertBanner } from "../components/SafetyAlertBanner";
import {
  checkSafetyHazard,
  parseScannedComponent,
} from "../services/hazardRules";
import {
  analyzeHardwareImage,
  type HardwareAnalysis,
  type VisionCategory,
} from "../services/visionScanner";
import {
  type InventoryCategory,
  useInventoryStore,
} from "../store/inventoryStore";
import { cardShadow, palette } from "../theme";

const INVENTORY_CATEGORY_MAP: Record<VisionCategory, InventoryCategory> = {
  Discrete: "Discrete",
  ICs: "ICs",
  Modules: "Modules",
  Appliance: "Other",
};

export function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const autoRequestedPermission = useRef(false);

  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);

  const [scanText, setScanText] = useState("");
  const [analysis, setAnalysis] = useState<HardwareAnalysis | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [addedKeys, setAddedKeys] = useState<string[]>([]);
  const [addedManualText, setAddedManualText] = useState<string | null>(null);

  const addItem = useInventoryStore((state) => state.addItem);

  const cameraGranted = permission?.granted ?? false;
  const cameraReady = cameraGranted && isCameraReady;
  const manualDetected = useMemo(() => parseScannedComponent(scanText), [scanText]);
  const manualHazard = useMemo(() => checkSafetyHazard(scanText), [scanText]);
  const activeHazard = manualDetected?.hazard ?? analysis?.hazard ?? manualHazard;

  const addedSet = useMemo(
    () => new Set(addedKeys.map((key) => key.toLowerCase())),
    [addedKeys],
  );
  const addedItem = analysis
    ? addedSet.has(analysis.itemName.trim().toLowerCase())
    : false;
  const addedManual =
    addedManualText !== null && addedManualText === scanText;

  // Ask once on mount. If the OS will not prompt again, the fallback panel
  // points the user at system settings instead of silently failing.
  useEffect(() => {
    if (!permission || permission.granted || autoRequestedPermission.current) {
      return;
    }

    if (!permission.canAskAgain) {
      return;
    }

    autoRequestedPermission.current = true;
    void requestPermission();
  }, [permission, requestPermission]);

  async function handleRequestPermission() {
    if (isRequestingPermission) return;

    setIsRequestingPermission(true);

    try {
      if (permission && !permission.canAskAgain) {
        await Linking.openSettings();
      } else {
        await requestPermission();
      }
    } catch (error) {
      setScanError(
        error instanceof Error
          ? error.message
          : "Could not open camera settings.",
      );
    } finally {
      setIsRequestingPermission(false);
    }
  }

  function markAdded(name: string) {
    const key = name.trim().toLowerCase();
    if (!key) return;

    setAddedKeys((current) =>
      current.includes(key) ? current : [...current, key],
    );
  }

  async function handleScanHardware() {
    if (isScanning) return;

    const camera = cameraRef.current;

    if (!camera || !cameraReady) {
      setScanError("Camera is still warming up. Give it a second and try again.");
      return;
    }

    setIsScanning(true);
    setScanError(null);

    try {
      const photo = await camera.takePictureAsync({
        base64: true,
        quality: 0.45,
      });

      if (!photo?.base64) {
        throw new Error("The camera returned no image data. Try the scan again.");
      }

      const result = await analyzeHardwareImage(photo.base64);

      setAnalysis(result);
      setScanText("");
      setAddedKeys([]);
      setAddedManualText(null);
    } catch (error) {
      setScanError(
        error instanceof Error
          ? error.message
          : "Hardware scan failed. Try again.",
      );
    } finally {
      setIsScanning(false);
    }
  }

  function handleAddHardware() {
    if (!analysis || addedItem) return;

    addItem({
      component_name: analysis.itemName,
      category: INVENTORY_CATEGORY_MAP[analysis.category],
      qty: 1,
      specs: {
        source: "Vision scan",
        description: analysis.description,
        harvestable_parts: analysis.harvestableParts,
        estimated_value_or_use: analysis.estimatedValueOrUse,
        hazard: analysis.hazard.severity,
        hazard_warning: analysis.isHazardous ? analysis.hazardWarning : null,
        vision_model: analysis.modelUsed,
        scanned_at: analysis.scannedAt,
      },
      is_public: false,
    });

    markAdded(analysis.itemName);
  }

  function handleAddPart(part: string) {
    if (!analysis) return;

    const key = part.trim().toLowerCase();
    if (!key || addedSet.has(key)) return;

    const inferredCategory = parseScannedComponent(part)?.category;

    addItem({
      component_name: part,
      category: inferredCategory ?? INVENTORY_CATEGORY_MAP[analysis.category],
      qty: 1,
      specs: {
        source: "Vision scan",
        parent_item: analysis.itemName,
        notes: `Harvested from ${analysis.itemName}`,
        hazard: analysis.hazard.severity,
        scanned_at: analysis.scannedAt,
      },
      is_public: false,
    });

    markAdded(part);
  }

  function handleAddManual() {
    if (!manualDetected || addedManual) return;

    addItem({
      component_name: manualDetected.partNumber ?? manualDetected.label,
      category: manualDetected.category,
      qty: 1,
      specs: {
        source: "Manual entry",
        raw_text: scanText,
        part_number: manualDetected.partNumber,
        hazard: manualDetected.hazard.severity,
        hazard_warning: manualDetected.hazard.isHazardous
          ? manualDetected.hazard.warningTitle
          : null,
      },
      is_public: false,
    });

    setAddedManualText(scanText);
  }

  return (
    <SafeAreaView className="flex-1 bg-circuit-bg" edges={["top"]}>
      <View className="px-5 pt-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-[0.28em] text-circuit-accent-deep">
              Hardware Scanner
            </Text>
            <Text className="mt-1 text-3xl font-black tracking-tight text-circuit-ink">
              Safety Scan
            </Text>
            <Text className="mt-1 text-xs text-circuit-muted">
              AI vision + high-voltage hazard detection
            </Text>
          </View>

          <View
            className={`mt-1 flex-row items-center gap-1.5 rounded-full border px-2.5 py-1.5 ${
              activeHazard.isHazardous
                ? "border-[#FCA5A5] bg-circuit-alert-tint"
                : "border-[#A7F3D0] bg-circuit-accent-tint"
            }`}
          >
            <View
              className={`h-1.5 w-1.5 rounded-full ${
                activeHazard.isHazardous
                  ? "bg-circuit-alert"
                  : "bg-circuit-accent"
              }`}
            />
            <Text
              className={`text-[9px] font-bold uppercase tracking-wider ${
                activeHazard.isHazardous
                  ? "text-circuit-alert-deep"
                  : "text-circuit-accent-deep"
              }`}
            >
              {activeHazard.isHazardous ? "Hazard" : "Safe"}
            </Text>
          </View>
        </View>
      </View>

      <View className="mt-4 px-5">
        <View
          className="relative h-[300px] overflow-hidden rounded-3xl border border-circuit-border bg-circuit-ink"
          style={cardShadow}
        >
          {permission === null ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={palette.accentOnDark} />
              <Text className="mt-3 text-xs text-[#C3D0C6]">
                Checking camera permissions...
              </Text>
            </View>
          ) : cameraGranted ? (
            <CameraView
              active
              enableTorch={torchEnabled}
              facing="back"
              onCameraReady={() => setIsCameraReady(true)}
              onMountError={(event) =>
                setScanError(
                  event.message || "The camera preview could not start.",
                )
              }
              ref={cameraRef}
              style={{ flex: 1 }}
            />
          ) : (
            <View className="flex-1 items-center justify-center px-8">
              <Ionicons
                name="camera-outline"
                size={36}
                color={palette.accentOnDark}
              />
              <Text className="mt-3 text-center text-sm font-bold text-white">
                {permission.canAskAgain
                  ? "Camera access required"
                  : "Camera access blocked"}
              </Text>
              <Text className="mt-1 text-center text-xs leading-5 text-[#C3D0C6]">
                {permission.canAskAgain
                  ? "Grant camera access to photograph electronics and identify salvageable parts."
                  : "Enable camera access in system settings, then return to scan hardware."}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={isRequestingPermission}
                onPress={handleRequestPermission}
                className={`mt-4 flex-row items-center gap-2 rounded-full px-4 py-2.5 ${
                  isRequestingPermission
                    ? "bg-circuit-accent/50"
                    : "bg-circuit-accent"
                }`}
              >
                {isRequestingPermission ? (
                  <ActivityIndicator size="small" color={palette.panel} />
                ) : null}
                <Text className="text-xs font-black uppercase tracking-wider text-white">
                  {permission.canAskAgain ? "Grant access" : "Open settings"}
                </Text>
              </Pressable>
            </View>
          )}

          {cameraGranted ? (
            <View className="absolute inset-0" pointerEvents="box-none">
              <View
                className="absolute inset-0 bg-black/10"
                pointerEvents="none"
              />

              <View
                className="absolute inset-0 items-center justify-center"
                pointerEvents="none"
              >
                <View className="h-[150px] w-[240px]">
                  <View className="absolute left-0 top-0 h-9 w-9 rounded-tl-2xl border-l-2 border-t-2 border-[#4ADE80]" />
                  <View className="absolute right-0 top-0 h-9 w-9 rounded-tr-2xl border-r-2 border-t-2 border-[#4ADE80]" />
                  <View className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-2xl border-b-2 border-l-2 border-[#4ADE80]" />
                  <View className="absolute bottom-0 right-0 h-9 w-9 rounded-br-2xl border-b-2 border-r-2 border-[#4ADE80]" />
                  <View className="absolute inset-x-6 top-1/2 h-[1px] bg-[#4ADE80]/70" />
                  <Text className="absolute bottom-4 w-full text-center text-[8px] font-bold uppercase tracking-[0.25em] text-white/75">
                    Frame hardware
                  </Text>
                </View>
              </View>

              <View className="absolute left-3 right-3 top-3 flex-row items-center justify-between">
                <View className="flex-row items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1.5">
                  {isScanning || !cameraReady ? (
                    <ActivityIndicator
                      size="small"
                      color={palette.accentOnDark}
                    />
                  ) : (
                    <View className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
                  )}
                  <Text className="text-[9px] font-bold uppercase tracking-wider text-white">
                    {isScanning
                      ? "Vision scanning"
                      : cameraReady
                        ? "Vision ready"
                        : "Warming up"}
                  </Text>
                </View>

                <Pressable
                  accessibilityLabel="Toggle camera torch"
                  accessibilityRole="button"
                  onPress={() => setTorchEnabled((value) => !value)}
                  className="h-9 w-9 items-center justify-center rounded-full bg-black/70"
                >
                  <Ionicons
                    name={torchEnabled ? "flash" : "flash-off-outline"}
                    size={18}
                    color={
                      torchEnabled ? palette.accentOnDark : palette.onDarkMuted
                    }
                  />
                </Pressable>
              </View>

              {activeHazard.isHazardous ? (
                <View className="absolute left-3 right-3 top-14">
                  <SafetyAlertBanner hazard={activeHazard} />
                </View>
              ) : null}

              <View className="absolute bottom-3 left-0 right-0 items-center">
                <Pressable
                  accessibilityLabel="Scan hardware"
                  accessibilityRole="button"
                  disabled={isScanning || !cameraReady}
                  onPress={handleScanHardware}
                  className={`flex-row items-center gap-2 rounded-full px-5 py-3 ${
                    isScanning || !cameraReady
                      ? "bg-circuit-accent/50"
                      : "bg-circuit-accent"
                  }`}
                >
                  {isScanning ? (
                    <ActivityIndicator size="small" color={palette.panel} />
                  ) : (
                    <Ionicons name="camera" size={18} color={palette.panel} />
                  )}
                  <Text className="text-xs font-black uppercase tracking-wider text-white">
                    {isScanning ? "Scanning..." : "Scan Hardware"}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {isScanning ? (
            <View className="absolute inset-0 items-center justify-center bg-circuit-panel/95 px-8">
              <ActivityIndicator color={palette.accent} size="large" />
              <Text className="mt-4 text-sm font-black uppercase tracking-wider text-circuit-ink">
                Analyzing hardware
              </Text>
              <Text className="mt-1 text-center text-[11px] leading-4 text-circuit-muted">
                Capturing the frame and asking the vision model to identify
                salvageable parts.
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerClassName="gap-3 pb-8 pt-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {scanError ? (
          <View className="rounded-2xl border border-circuit-alert/40 bg-circuit-alert-tint p-4">
            <View className="flex-row items-start gap-2.5">
              <Ionicons
                name="alert-circle"
                size={17}
                color={palette.alert}
              />
              <View className="flex-1">
                <Text className="text-xs font-bold text-circuit-alert-deep">
                  Scan failed
                </Text>
                <Text className="mt-1 text-[11px] leading-4 text-[#991B1B]">
                  {scanError}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Dismiss scan error"
                accessibilityRole="button"
                onPress={() => setScanError(null)}
                className="h-6 w-6 items-center justify-center rounded-full bg-[#FECACA]"
              >
                <Ionicons name="close" size={13} color={palette.alertDeep} />
              </Pressable>
            </View>
          </View>
        ) : null}

        {manualDetected ? (
          <View
            className="rounded-2xl border border-circuit-border bg-circuit-panel p-4"
            style={cardShadow}
          >
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
                  Manual component
                </Text>
                <Text
                  className="mt-1 text-lg font-black tracking-tight text-circuit-ink"
                  numberOfLines={1}
                >
                  {manualDetected.partNumber ?? manualDetected.label}
                </Text>
                {manualDetected.partNumber ? (
                  <Text
                    className="mt-0.5 text-xs text-circuit-muted"
                    numberOfLines={1}
                  >
                    {manualDetected.label}
                  </Text>
                ) : null}

                <View className="mt-2 flex-row flex-wrap items-center gap-2">
                  <View className="rounded-full border border-[#A7F3D0] bg-circuit-accent-tint px-2 py-0.5">
                    <Text className="text-[10px] font-bold uppercase tracking-wider text-circuit-accent-deep">
                      {manualDetected.category}
                    </Text>
                  </View>
                  <View
                    className={`rounded-full px-2 py-0.5 ${
                      manualHazard.isHazardous
                        ? "bg-circuit-alert-tint"
                        : "bg-circuit-accent-tint"
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        manualHazard.isHazardous
                          ? "text-circuit-alert-deep"
                          : "text-circuit-accent-deep"
                      }`}
                    >
                      {manualHazard.severity}
                    </Text>
                  </View>
                </View>
              </View>

              <Ionicons
                name={
                  manualHazard.isHazardous ? "warning" : "checkmark-circle"
                }
                size={22}
                color={
                  manualHazard.isHazardous ? palette.alert : palette.accent
                }
              />
            </View>

            {manualHazard.isHazardous ? (
              <View className="mt-3">
                <SafetyAlertBanner hazard={manualHazard} />
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              disabled={addedManual}
              onPress={handleAddManual}
              className={`mt-4 flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 ${
                addedManual ? "bg-circuit-accent-tint" : "bg-circuit-accent"
              }`}
            >
              <Ionicons
                name={addedManual ? "checkmark-circle" : "add"}
                size={17}
                color={addedManual ? palette.accentDeep : palette.panel}
              />
              <Text
                className={`text-xs font-black uppercase tracking-wider ${
                  addedManual ? "text-circuit-accent-deep" : "text-white"
                }`}
              >
                {addedManual ? "Added to Junk Drawer" : "Add to Junk Drawer"}
              </Text>
            </Pressable>
          </View>
        ) : analysis ? (
          <View
            className="rounded-2xl border border-circuit-border bg-circuit-panel p-4"
            style={cardShadow}
          >
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-accent-deep">
                  Vision scan result
                </Text>
                <Text className="mt-1 text-xl font-black tracking-tight text-circuit-ink">
                  {analysis.itemName}
                </Text>

                <View className="mt-2 flex-row flex-wrap items-center gap-2">
                  <View className="rounded-full border border-[#A7F3D0] bg-circuit-accent-tint px-2 py-0.5">
                    <Text className="text-[10px] font-bold uppercase tracking-wider text-circuit-accent-deep">
                      {analysis.category}
                    </Text>
                  </View>
                  <View
                    className={`rounded-full px-2 py-0.5 ${
                      analysis.hazard.isHazardous
                        ? "bg-circuit-alert-tint"
                        : "bg-circuit-accent-tint"
                    }`}
                  >
                    <Text
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        analysis.hazard.isHazardous
                          ? "text-circuit-alert-deep"
                          : "text-circuit-accent-deep"
                      }`}
                    >
                      {analysis.hazard.severity}
                    </Text>
                  </View>
                  <View className="rounded-full bg-circuit-bg px-2 py-0.5">
                    <Text className="text-[9px] font-bold uppercase tracking-wider text-circuit-placeholder">
                      AI vision
                    </Text>
                  </View>
                </View>
              </View>

              <Ionicons
                name={
                  analysis.hazard.isHazardous
                    ? "warning"
                    : "checkmark-circle"
                }
                size={22}
                color={
                  analysis.hazard.isHazardous
                    ? palette.alert
                    : palette.accent
                }
              />
            </View>

            <Text className="mt-3 text-xs leading-5 text-circuit-muted">
              {analysis.description}
            </Text>

            {analysis.hazard.isHazardous ? (
              <View className="mt-3">
                <SafetyAlertBanner hazard={analysis.hazard} />
              </View>
            ) : null}

            {analysis.harvestableParts.length > 0 ? (
              <View className="mt-4">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                    Harvestable parts
                  </Text>
                  <Text className="text-[9px] uppercase tracking-wider text-circuit-placeholder">
                    Tap to add
                  </Text>
                </View>

                <View className="mt-2 flex-row flex-wrap gap-2">
                  {analysis.harvestableParts.map((part) => {
                    const isAdded = addedSet.has(part.trim().toLowerCase());

                    return (
                      <Pressable
                        key={part}
                        accessibilityLabel={`Add ${part} to inventory`}
                        accessibilityRole="button"
                        disabled={isAdded}
                        onPress={() => handleAddPart(part)}
                        className={`flex-row items-center gap-1 rounded-full border px-2.5 py-1 ${
                          isAdded
                            ? "border-[#A7F3D0] bg-circuit-accent-tint"
                            : "border-circuit-border bg-circuit-bg"
                        }`}
                      >
                        <Ionicons
                          name={isAdded ? "checkmark" : "add"}
                          size={11}
                          color={
                            isAdded ? palette.accentDeep : palette.accent
                          }
                        />
                        <Text
                          className={`text-[10px] font-semibold ${
                            isAdded
                              ? "text-circuit-accent-deep"
                              : "text-circuit-ink"
                          }`}
                        >
                          {part}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <View className="mt-4 rounded-xl border border-circuit-border bg-circuit-bg px-3 py-2.5">
              <View className="flex-row items-center gap-1.5">
                <Ionicons
                  name="pricetag-outline"
                  size={12}
                  color={palette.solar}
                />
                <Text className="text-[9px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                  Value / use
                </Text>
              </View>
              <Text className="mt-1 text-xs leading-5 text-circuit-ink">
                {analysis.estimatedValueOrUse}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={addedItem}
              onPress={handleAddHardware}
              className={`mt-4 flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 ${
                addedItem ? "bg-circuit-accent-tint" : "bg-circuit-accent"
              }`}
            >
              <Ionicons
                name={addedItem ? "checkmark-circle" : "add"}
                size={17}
                color={addedItem ? palette.accentDeep : palette.panel}
              />
              <Text
                className={`text-xs font-black uppercase tracking-wider ${
                  addedItem ? "text-circuit-accent-deep" : "text-white"
                }`}
              >
                {addedItem
                  ? "Added to Junk Drawer"
                  : "Add item to Junk Drawer"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="rounded-2xl border border-dashed border-circuit-border bg-circuit-panel px-4 py-5">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-circuit-accent-tint">
                <Ionicons
                  name="scan-outline"
                  size={20}
                  color={palette.accent}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-circuit-ink">
                  No hardware captured yet
                </Text>
                <Text className="mt-0.5 text-xs leading-5 text-circuit-muted">
                  Point the camera at a device and tap Scan Hardware, or type a
                  part number below.
                </Text>
              </View>
            </View>
          </View>
        )}

        <View
          className="rounded-2xl border border-circuit-border bg-circuit-panel p-4"
          style={cardShadow}
        >
          <View className="flex-row items-center gap-2">
            <Ionicons name="create-outline" size={15} color={palette.accent} />
            <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
              Manual label entry
            </Text>
          </View>
          <Text className="mt-1 text-[10px] leading-4 text-circuit-placeholder">
            Use this when a label is worn, scorched, or unreadable. Hazard
            checks run as you type.
          </Text>

          <TextInput
            autoCapitalize="characters"
            autoCorrect={false}
            multiline
            onChangeText={setScanText}
            placeholder="Type a part number or appliance name..."
            placeholderTextColor={palette.placeholder}
            value={scanText}
            className="mt-3 min-h-[72px] rounded-xl border border-circuit-border bg-circuit-bg px-3.5 py-3 text-sm text-circuit-ink"
          />

          {scanText.trim() ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setScanText("")}
              className="mt-2 flex-row items-center gap-1 self-start"
            >
              <Ionicons
                name="close-circle"
                size={13}
                color={palette.tabInactive}
              />
              <Text className="text-[10px] font-semibold uppercase tracking-wider text-circuit-placeholder">
                Clear scan
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View className="rounded-2xl border border-circuit-border bg-circuit-panel p-4">
          <View className="flex-row items-center gap-2">
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={palette.solar}
            />
            <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-circuit-muted">
              Safety protocol
            </Text>
          </View>
          <Text className="mt-2 text-xs leading-5 text-circuit-muted">
            Always unplug e-waste before inspection. Treat capacitors as
            charged until proven otherwise, and never open a CRT, microwave, or
            power supply without proper discharge tools.
          </Text>
          <Text className="mt-2 text-[10px] leading-4 text-circuit-placeholder">
            Photos are sent to OpenRouter for identification. The local hazard
            rules always run on top of the model result.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
