import { Pressable, StyleProp, Text, ViewStyle } from "react-native";
import { wire } from "./wire";

type Props = {
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

// A button in the wireframe look: black box, bright border, lights up while pressed
export default function WireButton({ label, onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [wire.button, pressed && wire.buttonPressed, style]}
    >
      <Text style={wire.buttonText}>{label}</Text>
    </Pressable>
  );
}
