import { ViroMaterials } from "@reactvision/react-viro";

// The wireframe look for AR models: a wide BLACK halo around the model and a thin bright
// outline on top of it, so the model stands out against any room. (Colors match components/ui/wire.ts.)
//
// How: the model is drawn two extra times with these materials. The geometry shader pushes every
// vertex outward along its normal, and cullMode "Front" hides the side facing the camera, so only a
// band around the edge shows (the "inverted hull" trick). The real model is drawn as it always was.

// Band widths in meters, measured in the room (so they look right at desk distance)
export const HALO_WIDTH = 0.006;
export const LINE_WIDTH = 0.0025;

// `width` is set from code (setWireWidth), in the model's own units
const hull = (r: number, g: number, b: number) => ({
  lightingModel: "Constant" as const,
  cullMode: "Front" as const,
  shaderModifiers: {
    geometry: `
      uniform highp float width;
      _geometry.position.xyz += normalize(_geometry.normal) * width;
    `,
    surface: `
      _surface.diffuse_color = vec4(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)}, 1.0);
    `,
  },
});

ViroMaterials.createMaterials({
  wireHalo: hull(0, 0, 0),
  wireLine: hull(0.25, 0.9, 1.0), // WIRE.accent #40E6FF
  // The flat ring that shows where "Place here" will put the model: black under, bright on top
  ringHalo: { lightingModel: "Constant", diffuseColor: "#000000" },
  ringLine: { lightingModel: "Constant", diffuseColor: "#40E6FF" },
});

/**
 * Tells the halo and outline how far to push out, in the model's own units.
 * `modelScale` is the scale the model is drawn at (size x zoom), so the bands stay the same
 * size in the room however big the model is.
 */
export function setWireWidth(modelScale: number) {
  const s = Math.max(modelScale, 1e-4);
  ViroMaterials.updateShaderUniform("wireHalo", "width", "float", HALO_WIDTH / s);
  ViroMaterials.updateShaderUniform("wireLine", "width", "float", LINE_WIDTH / s);
}
