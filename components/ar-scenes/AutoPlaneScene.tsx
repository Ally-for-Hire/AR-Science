import { createContext, useContext, useEffect, useRef } from "react";
import {
  ViroARScene,
  ViroARPlane,
  Viro3DObject,
  ViroAmbientLight,
  ViroAnchor,
  ViroARHitTestResult,
  ViroCameraARHitTest,
  ViroNode,
  ViroPinchStateTypes,
  ViroPolyline,
  ViroRotateStateTypes,
} from "@reactvision/react-viro";
import { SceneProps, Viro3DPoint } from "./types";
import { setWireWidth } from "./WireMaterials";
import { useSettings } from "@/contexts/SettingsContext";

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
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 3;
export const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

// Keeps a turn between 0 and 360 degrees
export const wrapTurn = (degrees: number) => ((degrees % 360) + 360) % 360;

// Twisting two fingers clockwise should turn the model clockwise (seen from above).
// If it turns the wrong way on a device, flip this to 1.
const TWIST_DIRECTION = -1;

// The model's zoom lives in app/ar.tsx, so the on-screen - and + buttons can change it too
export const ZoomContext = createContext<{ zoom: number; setZoom: (zoom: number) => void }>({
  zoom: 1,
  setZoom: () => {},
});

// How far the model is turned from its starting way, in degrees (app/ar.tsx has the Turn buttons)
export const TurnContext = createContext<{ turn: number; setTurn: (turn: number) => void }>({
  turn: 0,
  setTurn: () => {},
});

// Where the model stands, and the "New spot" mode (all owned by app/ar.tsx):
// - spot: the point on a real surface the model was placed on (null until a surface is found)
// - placing: true while the student is choosing a new spot with the ring
// - target: the point on a surface in the middle of the screen, while placing (null if none)
export type Placement = {
  spot: Viro3DPoint | null;
  placing: boolean;
  target: Viro3DPoint | null;
  onSurfaceFound: (point: Viro3DPoint) => void;
  onTarget: (point: Viro3DPoint | null) => void;
};
export const PlacementContext = createContext<Placement>({
  spot: null,
  placing: false,
  target: null,
  onSurfaceFound: () => {},
  onTarget: () => {},
});

// Goes up by one each time Reset is tapped (provided by app/ar.tsx)
export const ResetContext = createContext(0);

// Which model to show (provided by app/ar.tsx)
export const ModelContext = createContext<ModelName>("robot");

type PlacedModelProps = {
  modelName: ModelName;
  position: Viro3DPoint;
  // False while choosing a new spot: the model only shows where it would go
  interactive: boolean;
  visible: boolean;
};

// Its own component so that Reset, which gives it a new key, also undoes any dragging
const PlacedModel = ({ modelName, position, interactive, visible }: PlacedModelProps) => {
  const model = MODELS[modelName];
  const { zoom, setZoom } = useContext(ZoomContext);
  const { turn, setTurn } = useContext(TurnContext);
  const { wireframeEnabled } = useSettings();
  // Keep the halo and outline the same size in the room at any zoom
  useEffect(() => {
    setWireWidth(model.scale[0] * zoom);
  }, [model, zoom]);
  // Viro measures each pinch and twist from where it started, so keep the values from that moment
  const zoomAtPinchStart = useRef(1);
  const turnAtTwistStart = useRef(0);

  const onPinch = (state: ViroPinchStateTypes, scaleFactor: number) => {
    if (state === ViroPinchStateTypes.PINCH_START) {
      zoomAtPinchStart.current = zoom;
      return;
    }
    setZoom(clampZoom(zoomAtPinchStart.current * scaleFactor));
  };

  // Two fingers twisting on the screen turn the model smoothly, like turning a real object
  const onRotate = (state: ViroRotateStateTypes, rotationFactor: number) => {
    if (state === ViroRotateStateTypes.ROTATE_START) {
      turnAtTwistStart.current = turn;
      return;
    }
    setTurn(wrapTurn(turnAtTwistStart.current + TWIST_DIRECTION * rotationFactor));
  };

  const scale: Viro3DPoint = [model.scale[0] * zoom, model.scale[1] * zoom, model.scale[2] * zoom];
  const rotation: Viro3DPoint = [0, model.rotation[1] + turn, 0];

  // The node is what gets dragged, so the model and its halo/outline copies move together.
  // Drags, pinches and twists on any of the copies reach the node's handlers.
  return (
    <ViroNode
      position={position}
      visible={visible}
      dragType="FixedToPlane"
      // planePoint is in world space, so it has to be a point on the real surface
      dragPlane={{
        planePoint: position,
        planeNormal: [0, 1, 0],
        maxDistance: 3,
      }}
      // Viro only lets a node be dragged when it has an onDrag handler, so this switches dragging on and off
      onDrag={interactive ? () => {} : undefined}
      onPinch={interactive ? onPinch : undefined}
      onRotate={interactive ? onRotate : undefined}
    >
      {wireframeEnabled && (
        <>
          {/* Wide black halo, then the thin bright outline on top of it (WireMaterials.ts) */}
          <Viro3DObject source={model.source} type="GLB" scale={scale} rotation={rotation} materials={["wireHalo"]} />
          <Viro3DObject source={model.source} type="GLB" scale={scale} rotation={rotation} materials={["wireLine"]} />
        </>
      )}
      <Viro3DObject source={model.source} type="GLB" scale={scale} rotation={rotation} />
    </ViroNode>
  );
};

// A flat ring lying on the surface, showing where "Place here" will put the model
const RING_RADIUS = 0.15; // meters, wide enough to show around the model's feet
const RING_POINTS: Viro3DPoint[] = Array.from({ length: 33 }, (_, i) => {
  const angle = (i / 32) * 2 * Math.PI;
  return [Math.cos(angle) * RING_RADIUS, Math.sin(angle) * RING_RADIUS, 0];
});

const PlaceRing = ({ position }: { position: Viro3DPoint }) => (
  <ViroNode position={position}>
    {/* Lines are drawn standing up, so tip them over to lie flat; black under, bright on top */}
    <ViroPolyline position={[0, 0.002, 0]} rotation={[-90, 0, 0]} points={RING_POINTS} thickness={0.014} materials={["ringHalo"]} />
    <ViroPolyline position={[0, 0.004, 0]} rotation={[-90, 0, 0]} points={RING_POINTS} thickness={0.006} materials={["ringLine"]} />
  </ViroNode>
);

// Hits on a known surface are best; a single tracked point is the fallback
const SURFACE_HITS: ViroARHitTestResult["type"][] = [
  "ExistingPlaneUsingExtent",
  "ExistingPlane",
  "EstimatedHorizontalPlane",
];
// Ignore hits less than this far below the phone, so the ceiling and walls at eye height don't count
const MIN_DROP = 0.15; // meters
// Don't update the ring more than ~10 times a second or for moves under 1 cm
const RING_UPDATE_MS = 100;
const RING_MIN_MOVE = 0.01; // meters

const AutoPlaneScene = (_props: SceneProps = {}) => {
  const resetCount = useContext(ResetContext);
  const modelName = useContext(ModelContext);
  const { spot, placing, target, onSurfaceFound, onTarget } = useContext(PlacementContext);
  const lastTarget = useRef<{ point: Viro3DPoint | null; time: number }>({ point: null, time: 0 });

  // Start each "New spot" fresh
  useEffect(() => {
    lastTarget.current = { point: null, time: 0 };
  }, [placing]);

  // First time only: put the model on the first table or floor found, so it appears without any taps
  const onPlaneDetected = (anchor: ViroAnchor) => {
    if (!spot && !placing) {
      onSurfaceFound(anchor.position);
    }
  };

  // While placing, Viro reports every frame where the middle of the screen meets the room
  const onCameraARHitTest = (event: ViroCameraARHitTest) => {
    const now = Date.now();
    if (now - lastTarget.current.time < RING_UPDATE_MS) return;
    const maxHeight = event.cameraOrientation.position[1] - MIN_DROP;
    const below = event.hitTestResults.filter((hit) => hit.transform.position[1] < maxHeight);
    const hit =
      below.find((h) => SURFACE_HITS.includes(h.type)) ?? below.find((h) => h.type === "FeaturePoint");
    const point = hit ? hit.transform.position : null;

    const last = lastTarget.current.point;
    if (!point && !last) return;
    if (point && last && Math.hypot(point[0] - last[0], point[1] - last[1], point[2] - last[2]) < RING_MIN_MOVE) return;
    lastTarget.current = { point, time: now };
    onTarget(point);
  };

  // While placing, the model previews on the ring (and hides when there is no surface under it)
  const modelPosition = placing ? target ?? spot : spot;

  // "Looking for a surface" is shown by the screen's hint card (app/ar.tsx), not as 3D text
  return (
    <ViroARScene onCameraARHitTest={placing ? onCameraARHitTest : undefined}>
      <ViroAmbientLight color="#ffffff" intensity={200} />

      {/* Upward only: "Horizontal" also matches the ceiling, which Quest's
          room scan always reports. */}
      <ViroARPlane
        minHeight={0.1}
        minWidth={0.1}
        alignment="HorizontalUpward"
        onAnchorFound={onPlaneDetected}
      />

      {modelPosition && (
        // A new key makes React rebuild the model, which undoes any dragging (Reset and Swap)
        <PlacedModel
          key={`${modelName}-${resetCount}`}
          modelName={modelName}
          position={modelPosition}
          interactive={!placing}
          visible={!placing || target !== null}
        />
      )}

      {placing && target && <PlaceRing position={target} />}
    </ViroARScene>
  );
};

export default AutoPlaneScene;
