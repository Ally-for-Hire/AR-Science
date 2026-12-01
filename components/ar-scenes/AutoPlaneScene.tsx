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
  ViroPinchStateTypes,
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

// Pinch limits, as multiples of the model's normal size, so it never gets too small to grab
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

// Goes up by one each time Reset is tapped (provided by app/ar.tsx)
export const ResetContext = createContext(0);

// Which model to show (provided by app/ar.tsx)
export const ModelContext = createContext<ModelName>("robot");

type PlacedModelProps = {
  modelName: ModelName;
  surfacePoint: Viro3DPoint;
};

// Its own component so that Reset and Swap, which give it a new key, also clear its turns and zoom
const PlacedModel = ({ modelName, surfacePoint }: PlacedModelProps) => {
  const model = MODELS[modelName];
  const [turns, setTurns] = useState(0);
  const [zoom, setZoom] = useState(1);
  // Letting go after a drag or pinch also counts as a click, so remember whether one happened
  const wasGesture = useRef(false);
  // Viro measures each pinch from where it started, so keep the zoom from that moment
  const zoomAtPinchStart = useRef(1);

  const onClickState = (state: ViroClickStateTypes) => {
    if (state === ViroClickStateTypes.CLICK_DOWN) {
      wasGesture.current = false;
    }
  };

  const onDrag = () => {
    wasGesture.current = true;
  };

  const onPinch = (state: ViroPinchStateTypes, scaleFactor: number) => {
    wasGesture.current = true;
    if (state === ViroPinchStateTypes.PINCH_START) {
      zoomAtPinchStart.current = zoom;
      return;
    }
    const newZoom = zoomAtPinchStart.current * scaleFactor;
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, newZoom)));
  };

  const onClick = () => {
    if (!wasGesture.current) {
      setTurns(turns + 1);
    }
  };

  return (
    <Viro3DObject
      source={model.source}
      position={[0, 0, 0]}
      scale={[model.scale[0] * zoom, model.scale[1] * zoom, model.scale[2] * zoom]}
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
      onPinch={onPinch}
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