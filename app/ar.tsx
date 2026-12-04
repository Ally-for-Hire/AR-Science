import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ViroARSceneNavigator } from "@reactvision/react-viro";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AutoPlaneScene, {
  clampZoom,
  ModelContext,
  ModelName,
  PlacementContext,
  ResetContext,
  TurnContext,
  wrapTurn,
  ZoomContext,
} from "@/components/ar-scenes/AutoPlaneScene";
import { Viro3DPoint } from "@/components/ar-scenes/types";
import WireButton from "@/components/ui/WireButton";
import { WIRE, wire } from "@/components/ui/wire";

// How much one tap on - or + zooms
const ZOOM_STEP = 1.25;
// How far one tap on a turn button turns the model, in degrees
const TURN_STEP = 15;

export default function ARView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [resetCount, setResetCount] = useState(0);
  const [model, setModel] = useState<ModelName>("robot");
  const [zoom, setZoom] = useState(1);
  const [turn, setTurn] = useState(0);
  // Where the model stands in the room, and the "New spot" mode (see PlacementContext)
  const [spot, setSpot] = useState<Viro3DPoint | null>(null);
  const [placing, setPlacing] = useState(false);
  const [target, setTarget] = useState<Viro3DPoint | null>(null);

  // Swap shows the other model on the same spot, at its normal size and facing
  const swapModel = () => {
    setModel(model === "robot" ? "dog" : "robot");
    setZoom(1);
    setTurn(0);
  };
  // Reset puts the model back where it was placed, facing its starting way, at normal size
  const reset = () => {
    setResetCount((count) => count + 1);
    setZoom(1);
    setTurn(0);
  };
  // New spot: a ring follows the middle of the screen over tables and floors
  const newSpot = () => {
    setTarget(null);
    setPlacing(true);
  };
  const placeHere = () => {
    if (!target) return;
    setSpot(target);
    setPlacing(false);
    setTarget(null);
  };
  const cancelPlacing = () => {
    setPlacing(false);
    setTarget(null);
  };

  const placement = {
    spot,
    placing,
    target,
    onSurfaceFound: setSpot,
    onTarget: setTarget,
  };

  // What to tell the student right now
  let prompt: string;
  let hint: string;
  if (placing) {
    prompt = target ? "Tap Place here to put it on the ring" : "Point at a table or floor";
    hint = target ? "Move your phone to slide the ring" : "Move slowly until the ring appears";
  } else if (spot) {
    prompt = "Drag to move, pinch to zoom";
    hint = "Twist two fingers to turn it, or use the Turn buttons";
  } else {
    prompt = "Looking for a table or floor...";
    hint = "Move your phone slowly over a flat surface";
  }

  // Wireframe look: every piece of text sits on a black card with a bright border, so it reads
  // over any room. Layout follows the design doc's AR view (UC-02): what to do at the top,
  // the model's name, and the controls at the bottom.
  return (
    <View style={styles.container}>
      <ModelContext.Provider value={model}>
        <ResetContext.Provider value={resetCount}>
          <ZoomContext.Provider value={{ zoom, setZoom }}>
            <TurnContext.Provider value={{ turn, setTurn }}>
              <PlacementContext.Provider value={placement}>
                <ViroARSceneNavigator
                  initialScene={{ scene: AutoPlaneScene }}
                  style={styles.container}
                />
              </PlacementContext.Provider>
            </TurnContext.Provider>
          </ZoomContext.Provider>
        </ResetContext.Provider>
      </ModelContext.Provider>

      {/* Top: Back, then the hint card and the model name chip */}
      <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
        <WireButton label="Back" onPress={() => router.back()} style={styles.back} />
        <View style={[wire.card, styles.hintCard]}>
          <Text style={wire.prompt}>{prompt}</Text>
          <Text style={wire.hint}>{hint}</Text>
        </View>
        <View style={[wire.card, styles.chip]}>
          <Text style={styles.chipText}>{model === "robot" ? "Robot" : "Dog"}</Text>
        </View>
      </View>

      {/* Bottom: only the buttons that make sense right now */}
      <View style={[styles.bottom, { bottom: insets.bottom + 24 }]} pointerEvents="box-none">
        {placing ? (
          <View style={styles.row}>
            <WireButton label="Cancel" onPress={cancelPlacing} />
            <View style={styles.spacer} />
            <WireButton label="Place here" onPress={placeHere} disabled={!target} />
          </View>
        ) : (
          <>
            {spot && (
              // Turn left / right, then smaller / bigger
              <View style={styles.row}>
                <WireButton label="< Turn" onPress={() => setTurn(wrapTurn(turn + TURN_STEP))} style={styles.turnButton} />
                <WireButton label="Turn >" onPress={() => setTurn(wrapTurn(turn - TURN_STEP))} style={styles.turnButton} />
                <View style={styles.spacer} />
                <WireButton label="-" onPress={() => setZoom(clampZoom(zoom / ZOOM_STEP))} style={styles.squareButton} />
                <WireButton label="+" onPress={() => setZoom(clampZoom(zoom * ZOOM_STEP))} style={styles.squareButton} />
              </View>
            )}
            <View style={styles.row}>
              <WireButton label={model === "robot" ? "Show dog" : "Show robot"} onPress={swapModel} />
              {spot && <WireButton label="New spot" onPress={newSpot} />}
              {spot && <WireButton label="Reset" onPress={reset} />}
            </View>
          </>
        )}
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
  bottom: {
    position: "absolute",
    left: 16,
    right: 16,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  spacer: {
    flex: 1,
  },
  turnButton: {
    paddingHorizontal: 14,
  },
  squareButton: {
    width: 54,
    paddingHorizontal: 0,
  },
});
