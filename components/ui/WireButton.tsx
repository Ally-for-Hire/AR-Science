import { Pressable, StyleProp, Text, ViewStyle } from "react-native";
import { wire } from "./wire";

type Props = {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  // Greyed out and can't be pressed (for example "Place here" before there is a surface under the ring)
  disabled?: boolean;
};

// A button in the wireframe look: black box, bright border, lights up while pressed
export default function WireButton({ label, onPress, style, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        wire.button,
        pressed && wire.buttonPressed,
        disabled && wire.buttonDisabled,
        style,
      ]}
    >
      <Text style={[wire.buttonText, disabled && wire.buttonTextDisabled]}>{label}</Text>
    </Pressable>
  );
}
