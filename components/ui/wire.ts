import { StyleSheet } from "react-native";

// The "wireframe" look: everything we draw sits on black and is edged in one bright color.
// A real room can be any color, but black-then-bright always stands out against it
// (like subtitles with a black outline). The 3D model uses the same colors (WireMaterials.ts).
export const WIRE = {
  accent: "#40E6FF", // Outlines, edges, highlights
  selected: "#FFD133", // Something the student tapped
  card: "rgba(3, 5, 8, 0.92)", // Black backing, a little see-through over the camera
  screen: "#000000", // Full-screen menus
  text: "#FFFFFF",
  textDim: "#CCD9E6",
  muted: "#6B707A", // Disabled things
  border: 2,
};

export const wire = StyleSheet.create({
  // A black box with a bright border, for text over the camera
  card: {
    backgroundColor: WIRE.card,
    borderColor: WIRE.accent,
    borderWidth: WIRE.border,
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  // A "wire" button: same box, bigger touch area
  button: {
    backgroundColor: WIRE.card,
    borderColor: WIRE.accent,
    borderWidth: WIRE.border,
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  buttonPressed: {
    backgroundColor: "rgba(64, 230, 255, 0.25)",
  },
  buttonDisabled: {
    borderColor: WIRE.muted,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: WIRE.text,
  },
  buttonTextDisabled: {
    color: WIRE.muted,
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: WIRE.accent,
  },
  prompt: {
    fontSize: 18,
    fontWeight: "600",
    color: WIRE.text,
    textAlign: "center",
  },
  hint: {
    fontSize: 14,
    color: WIRE.textDim,
    textAlign: "center",
    marginTop: 4,
  },
});
