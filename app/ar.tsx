import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ViroARSceneNavigator } from "@reactvision/react-viro";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AutoPlaneScene, {
  ModelContext,
  ModelName,
  ResetContext,
} from "@/components/ar-scenes/AutoPlaneScene";

export default function ARView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [resetCount, setResetCount] = useState(0);
  const [model, setModel] = useState<ModelName>("robot");

  const swapModel = () => {
    setModel(model === "robot" ? "dog" : "robot");
  };

  // Back, Swap and Reset are normal 2D buttons over the camera, so they stay put while the phone moves
  return (
    <View style={styles.container}>
      <ModelContext.Provider value={model}>
        <ResetContext.Provider value={resetCount}>
          <ViroARSceneNavigator
            initialScene={{ scene: AutoPlaneScene }}
            style={styles.container}
          />
        </ResetContext.Provider>
      </ModelContext.Provider>
      <Pressable
        style={[styles.button, styles.backButton, { top: insets.top + 16 }]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Back</Text>
      </Pressable>
      <View style={[styles.bottomBar, { bottom: insets.bottom + 32 }]}>
        <Pressable style={[styles.button, styles.bigButton]} onPress={swapModel}>
          <Text style={styles.buttonText}>
            {model === "robot" ? "Show dog" : "Show robot"}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.bigButton]}
          onPress={() => setResetCount((count) => count + 1)}
        >
          <Text style={styles.buttonText}>Reset model</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  button: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
  },
  backButton: {
    position: "absolute",
    left: 16,
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  bigButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
});