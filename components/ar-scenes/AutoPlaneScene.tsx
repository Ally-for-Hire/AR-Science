import { createContext, useContext, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import {
  ViroARScene,
  ViroText,
  ViroARPlane,
  Viro3DObject,
  ViroAmbientLight,
  ViroAnchor,
  ViroClickStateTypes,
} from "@reactvision/react-viro";
import { SceneProps, Viro3DPoint } from "./types";

// Size and facing for each model, taken from the starter kit's own scenes
const MODELS = {
  robot: {
    source: require("../../assets/models/robot.glb"),
    scale: [0.3, 0.3, 0.3] as Viro3DPoint,
    rotation: [0, 180, 0] as Viro3DPoint,
  },
  dog: {
    source: require("../../assets/models/dog.glb"),
    scale: [0.3, 0.3, 0.3] as Viro3DPoint,
    rotation: [0, 0, 0] as Viro3DPoint,
  },
};

export type ModelName = keyof typeof MODELS;

// Goes up by one each time Reset is tapped (provided by app/ar.tsx)
export const ResetContext = createContext(0);

// Which model to show (provided by app/ar.tsx)
export const ModelContext = createContext<ModelName>("robot");

type PlacedModelProps = {
  modelName: ModelName;
  surfacePoint: Viro3DPoint;
};

// Its own component so that Reset and Swap, which give it a new key, also clear its turns
const PlacedModel = ({ modelName, surfacePoint }: PlacedModelProps) => {
  const model = MODELS[modelName];
  const [turns, setTurns] = useState(0);
  // Letting go after a drag also counts as a click, so remember whether the finger moved the model
  const dragged = useRef(false);

  const onClickState = (state: ViroClickStateTypes) => {
    if (state === ViroClickStateTypes.CLICK_DOWN) {
      dragged.current = false;
    }
  };

  const onDrag = () => {
    dragged.current = true;
  };

  const onClick = () => {
    if (!dragged.current) {
      setTurns(turns + 1);
    }
  };

  return (
    <Viro3DObject
      source={model.source}
      position={[0, 0, 0]}
      scale={model.scale}
      rotation={[0, model.rotation[1] + turns * 90, 0]}
      type="GLB"
      dragType="FixedToPlane"
      // planePoint is in world space, so it has to be a point on the real surface
      dragPlane={{
        planePoint: surfacePoint,
        planeNormal: [0, 1, 0],
        maxDistance: 3,
      }}
      onClickState={onClickState}
      onDrag={onDrag}
      onClick={onClick}
    />
  );
};

const AutoPlaneScene = (_props: SceneProps = {}) => {
  const resetCount = useContext(ResetContext);
  const modelName = useContext(ModelContext);
  // World position of the detected surface; null until one is found
  const [surfacePoint, setSurfacePoint] = useState<Viro3DPoint | null>(null);

  const onPlaneDetected = (anchor: ViroAnchor) => {
    setSurfacePoint(anchor.position);
  };

  return (
    <ViroARScene>
      <ViroAmbientLight color="#ffffff" intensity={200} />

      {!surfacePoint && (
        <ViroText
          text="Detecting plane..."
          scale={[0.4, 0.4, 0.4]}
          position={[0, 0, -2]}
          style={styles.textStyle}
        />
      )}

      {/* Upward only: "Horizontal" also matches the ceiling, which Quest's
          room scan always reports. */}
      <ViroARPlane
        minHeight={0.1}
        minWidth={0.1}
        alignment="HorizontalUpward"
        onAnchorFound={onPlaneDetected}
      >
        {surfacePoint && (
          // A new key makes React rebuild the model, which puts it back at the center facing its starting way
          <PlacedModel
            key={`${modelName}-${resetCount}`}
            modelName={modelName}
            surfacePoint={surfacePoint}
          />
        )}
      </ViroARPlane>
    </ViroARScene>
  );
};

const styles = StyleSheet.create({
  textStyle: {
    fontFamily: "Arial",
    fontSize: 30,
    color: "#ffffff",
    textAlignVertical: "center",
    textAlign: "center",
  },
});

export default AutoPlaneScene;