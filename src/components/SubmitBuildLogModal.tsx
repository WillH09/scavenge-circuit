import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type {
  CommunityProjectOption,
  NewCommunityBuildInput,
} from "../services/communityService";
import { floatingShadow, palette } from "../theme";

const MAX_PHOTOS = 3;

type SubmitBuildLogModalProps = {
  visible: boolean;
  projects: CommunityProjectOption[];
  onClose: () => void;
  onSubmit: (input: NewCommunityBuildInput) => void;
};

export function SubmitBuildLogModal({
  visible,
  projects,
  onClose,
  onSubmit,
}: SubmitBuildLogModalProps) {
  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id ?? "",
  );
  const [rating, setRating] = useState(5);
  const [difficulty, setDifficulty] = useState(3);
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddPhotos() {
    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0 || isPicking) return;

    setError(null);
    setIsPicking(true);

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError("Photo library access is required to attach build photos.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: remaining > 1,
        selectionLimit: remaining,
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhotos((current) =>
          [...current, ...result.assets.map((asset) => asset.uri)].slice(
            0,
            MAX_PHOTOS,
          ),
        );
      }
    } catch {
      setError("Could not open the photo library. Try again.");
    } finally {
      setIsPicking(false);
    }
  }

  function handleRemovePhoto(uri: string) {
    setPhotos((current) => current.filter((photo) => photo !== uri));
  }

  function handleSubmit() {
    const project = projects.find((item) => item.id === selectedProjectId);

    if (!project) {
      setError("Choose a project to log.");
      return;
    }
    if (rating < 1) {
      setError("Add a star rating for the finished build.");
      return;
    }
    if (difficulty < 1) {
      setError("Vote on how difficult the build was.");
      return;
    }

    onSubmit({
      project,
      ratingStars: rating,
      difficultyVote: difficulty,
      notes: notes.trim(),
      photoUrls: photos,
    });
    onClose();
  }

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
          className="h-[90%] max-h-[720px] overflow-hidden rounded-t-3xl border-t border-circuit-border bg-circuit-panel"
          style={floatingShadow}
        >
          <SafeAreaView className="flex-1" edges={["bottom"]}>
            <View className="flex-row items-center justify-between border-b border-circuit-border px-5 py-4">
              <View className="flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[0.22em] text-circuit-accent-deep">
                  Community proof
                </Text>
                <Text className="mt-1 text-xl font-black tracking-tight text-circuit-ink">
                  Submit Build Log
                </Text>
              </View>

              <Pressable
                accessibilityLabel="Close build log form"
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

            <ScrollView
              className="flex-1 px-5"
              contentContainerClassName="gap-4 pb-6 pt-5"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View>
                <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                  Project
                </Text>
                <View className="mt-2 flex-row flex-wrap gap-2">
                  {projects.map((project) => {
                    const isActive = project.id === selectedProjectId;

                    return (
                      <Pressable
                        key={project.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        onPress={() => setSelectedProjectId(project.id)}
                        className={`rounded-full border px-3 py-2 ${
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
                          {project.title}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                    Star rating
                  </Text>
                  <Text className="text-[10px] font-bold text-circuit-accent-deep">
                    {rating}/5
                  </Text>
                </View>
                <View className="mt-2 flex-row items-center gap-2">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;
                    const isActive = value <= rating;

                    return (
                      <Pressable
                        key={value}
                        accessibilityLabel={`Rate ${value} out of 5 stars`}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        onPress={() => setRating(value)}
                        className={`h-11 flex-1 items-center justify-center rounded-xl border ${
                          isActive
                            ? "border-[#FCD34D] bg-circuit-solar-tint"
                            : "border-circuit-border bg-circuit-bg"
                        }`}
                      >
                        <Ionicons
                          name={isActive ? "star" : "star-outline"}
                          size={22}
                          color={isActive ? palette.solar : palette.border}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                    Difficulty vote
                  </Text>
                  <Text className="text-[10px] font-bold text-circuit-accent-deep">
                    {difficulty}/5
                  </Text>
                </View>
                <View className="mt-2 flex-row items-center gap-2">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;
                    const isActive = value <= difficulty;

                    return (
                      <Pressable
                        key={value}
                        accessibilityLabel={`Vote difficulty ${value} out of 5`}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        onPress={() => setDifficulty(value)}
                        className={`h-11 flex-1 items-center justify-center rounded-xl border ${
                          isActive
                            ? "border-[#A7F3D0] bg-circuit-accent-tint"
                            : "border-circuit-border bg-circuit-bg"
                        }`}
                      >
                        <Text
                          className={`text-sm font-black ${
                            isActive
                              ? "text-circuit-accent-deep"
                              : "text-circuit-placeholder"
                          }`}
                        >
                          {value}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View className="mt-1 flex-row justify-between">
                  <Text className="text-[9px] uppercase tracking-wider text-circuit-placeholder">
                    Easy
                  </Text>
                  <Text className="text-[9px] uppercase tracking-wider text-circuit-placeholder">
                    Brutal
                  </Text>
                </View>
              </View>

              <View>
                <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                  Build notes
                </Text>
                <TextInput
                  multiline
                  numberOfLines={4}
                  onChangeText={setNotes}
                  placeholder="What worked, what surprised you, and what you would change next time..."
                  placeholderTextColor={palette.placeholder}
                  textAlignVertical="top"
                  value={notes}
                  className="mt-2 min-h-[104px] rounded-xl border border-circuit-border bg-circuit-bg px-3.5 py-3 text-sm text-circuit-ink"
                />
              </View>

              <View>
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-circuit-muted">
                    Build photos
                  </Text>
                  <Text className="text-[9px] uppercase tracking-wider text-circuit-placeholder">
                    {photos.length}/{MAX_PHOTOS}
                  </Text>
                </View>

                <View className="mt-2 flex-row gap-2">
                  {photos.map((uri) => (
                    <View
                      key={uri}
                      className="h-[76px] w-[76px] overflow-hidden rounded-xl border border-circuit-border bg-circuit-bg"
                    >
                      <Image
                        accessibilityIgnoresInvertColors
                        className="h-full w-full"
                        resizeMode="cover"
                        source={{ uri }}
                      />
                      <Pressable
                        accessibilityLabel="Remove build photo"
                        accessibilityRole="button"
                        onPress={() => handleRemovePhoto(uri)}
                        className="absolute right-1 top-1 h-6 w-6 items-center justify-center rounded-full bg-circuit-ink/80"
                      >
                        <Ionicons name="close" size={13} color="#FFFFFF" />
                      </Pressable>
                    </View>
                  ))}

                  {photos.length < MAX_PHOTOS ? (
                    <Pressable
                      accessibilityLabel="Add build photos"
                      accessibilityRole="button"
                      disabled={isPicking}
                      onPress={() => void handleAddPhotos()}
                      className="h-[76px] w-[76px] items-center justify-center rounded-xl border border-dashed border-circuit-border bg-circuit-bg"
                    >
                      {isPicking ? (
                        <ActivityIndicator
                          size="small"
                          color={palette.accent}
                        />
                      ) : (
                        <>
                          <Ionicons
                            name="camera-outline"
                            size={20}
                            color={palette.accent}
                          />
                          <Text className="mt-1 text-[8px] font-bold uppercase tracking-wider text-circuit-muted">
                            Add photo
                          </Text>
                        </>
                      )}
                    </Pressable>
                  ) : null}
                </View>

                <Text className="mt-2 text-[10px] leading-4 text-circuit-placeholder">
                  Attach up to three bench photos. The first photo becomes the
                  feed thumbnail.
                </Text>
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
                <Ionicons
                  name="shield-checkmark"
                  size={18}
                  color={palette.panel}
                />
                <Text className="text-sm font-black uppercase tracking-wider text-white">
                  Publish verified build
                </Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
