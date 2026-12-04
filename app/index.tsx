import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import WireButton from "@/components/ui/WireButton";
import { WIRE, wire } from "@/components/ui/wire";

export default function Menu() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={wire.title}>AR Science</Text>
      <Text style={styles.subtitle}>Explore science in 3D</Text>

      <WireButton label="Start AR" onPress={() => router.push("/ar")} style={styles.button} />
      <WireButton label="Settings" onPress={() => router.push("/settings")} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: WIRE.screen,
    padding: 24,
  },
  subtitle: {
    fontSize: 16,
    color: WIRE.textDim,
    marginTop: 8,
    marginBottom: 48,
  },
  button: {
    width: 240,
    marginBottom: 16,
  },
});
