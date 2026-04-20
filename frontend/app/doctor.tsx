import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/context/AuthContext";

export default function DoctorScreen() {
  const { user } = useAuth();
  return (
    <View style={styles.container} testID="doctor-screen">
      <Ionicons name="construct" size={48} color="#0ea5a4" />
      <Text style={styles.title}>Merhaba, {user?.name ?? "Doktor"}</Text>
      <Text style={styles.sub}>
        E-Reçete oluşturma ekranı Phase 2&apos;de gelecek.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: { fontSize: 20, fontWeight: "700", color: "#0f172a" },
  sub: { fontSize: 14, color: "#64748b", textAlign: "center" },
});
