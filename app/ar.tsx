import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ViroARSceneNavigator } from "@reactvision/react-viro";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AutoPlaneScene, {
  clampZoom,
  ModelContext,
  ModelName,
  ResetContext,
  SurfaceFoundContext,
  ZoomContext,
} from "@/components/ar-scenes/AutoPlaneScene";
import WireButton from "@/components/ui/WireButton";
import { WIRE, wire } from "@/components/ui/wire";

// How much one tap on - or + zooms
const ZOOM_STEP = 1.25;

export default function ARView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [resetCount, setResetCount] = useState(0);
  const [model, setModel] = useState<ModelName>("robot");
  const [zoom, setZoom] = useState(1);
  const [surfaceFound, setSurfaceFound] = useState(false);

  // Swap and Reset rebuild the model at its normal size
  const swapModel = () => {
    setModel(model === "robot" ? "dog" : "robot");
    setZoom(1);
  };
  const reset = () => {
    setResetCount((count) => count + 1);
    setZoom(1);
  };

  // Wireframe look: every piece of text sits on a black card with a bright border, so it reads
  // over any room. Layout follows the design doc's AR view (UC-02): what to do at the top,
  // the model's name, and zoom buttons at the bottom right.
  return (
    <View style={styles.container}>
      <ModelContext.Provider value={model}>
        <ResetContext.Provider value={resetCount}>
          <ZoomContext.Provider value={{ zoom, setZoom }}>
            <SurfaceFoundContext.Provider value={() => setSurfaceFound(true)}>
              <ViroARSceneNavigator
                initialScene={{ scene: AutoPlaneScene }}
                style={styles.container}
              />
            </SurfaceFoundContext.Provider>
          </ZoomContext.Provider>
        </ResetContext.Provider>
      </ModelContext.Provider>

      {/* Top: Back, then the hint card and the model name chip */}
      <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
        <WireButton label="Back" onPress={() => router.back()} style={styles.back} />
        <View style={[wire.card, styles.hintCard]}>
          <Text style={wire.prompt}>
            {surfaceFound ? "Drag to move, tap to turn, pinch to zoom" : "Looking for a table or floor..."}
          </Text>
          {!surfaceFound && (
            <Text style={wire.hint}>Move your phone slowly over a flat surface</Text>
          )}
        </View>
        <View style={[wire.card, styles.chip]}>
          <Text style={styles.chipText}>{model === "robot" ? "Robot" : "Dog"}</Text>
        </View>
      </View>

      {/* Bottom: swap and reset, then zoom - and + */}
      <View style={[styles.bottomBar, { bottom: insets.bottom + 24 }]} pointerEvents="box-none">
        <WireButton label={model === "robot" ? "Show dog" : "Show robot"} onPress={swapModel} />
        <WireButton label="Reset" onPress={reset} />
        <View style={styles.spacer} />
        <WireButton label="-" onPress={() => setZoom(clampZoom(zoom / ZOOM_STEP))} style={styles.zoomButton} />
        <WireButton label="+" onPress={() => setZoom(clampZoom(zoom * ZOOM_STEP))} style={styles.zoomButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  top: {
    position: "absolute",
    left: 16,
    right: 16,
  },
  back: {
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  hintCard: {
    alignItems: "center",
  },
  chip: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 16,
    fontWeight: "600",
    color: WIRE.accent,
  },
  bottomBar: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  spacer: {
    flex: 1,
  },
  zoomButton: {
    width: 54,
    paddingHorizontal: 0,
  },
});
