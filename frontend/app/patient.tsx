import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/context/AuthContext";
import {
  mockGetPatientPrescriptions,
  Prescription,
} from "../src/api/mockApi";

export default function PatientScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [items, setItems] = useState<Prescription[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    const data = await mockGetPatientPrescriptions(user.tc);
    setItems(data);
  }, [user]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await load();
      setLoading(false);
    })();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const activeMeds = items
    .filter((p) => p.status === "active")
    .flatMap((p) => p.drugs.map((d) => d.name));

  const renderItem = ({ item }: { item: Prescription }) => {
    const isActive = item.status === "active";
    return (
      <View style={styles.card} testID={`rx-${item.code}`}>
        <View style={styles.cardTop}>
          <Text style={styles.code}>{item.code}</Text>
          <View
            style={[
              styles.badge,
              { backgroundColor: isActive ? "#0ea5a41A" : "#e2e8f0" },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: isActive ? "#0ea5a4" : "#64748b" },
              ]}
            >
              {isActive ? "Aktif" : "İşlenmiş"}
            </Text>
          </View>
        </View>
        <Text style={styles.meta}>{item.doctorName} • {item.issuedAt}</Text>
        <View style={styles.drugList}>
          {item.drugs.map((d) => (
            <View key={d.id} style={styles.drugRow}>
              <Ionicons name="medkit-outline" size={16} color="#0ea5a4" />
              <Text style={styles.drugName}>{d.name}</Text>
              <Text style={styles.drugDose}>{d.dosage}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container} testID="patient-screen">
      <View style={styles.hero}>
        <View>
          <Text style={styles.hi}>Merhaba,</Text>
          <Text style={styles.name}>{user?.name ?? "Hasta"}</Text>
        </View>
        <TouchableOpacity
          testID="open-ai-chat-btn"
          style={styles.chatBtn}
          onPress={() =>
            router.push({
              pathname: "/ai-chat",
              params: { meds: activeMeds.join("|") },
            })
          }
          activeOpacity={0.85}
        >
          <Ionicons name="chatbubbles" size={18} color="#fff" />
          <Text style={styles.chatBtnText}>AI Asistan</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Reçetelerim</Text>

      {loading ? (
        <ActivityIndicator color="#0ea5a4" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.code}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0ea5a4" />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>Henüz reçete bulunmuyor.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  hero: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  hi: { color: "#64748b", fontSize: 13 },
  name: { color: "#0f172a", fontSize: 20, fontWeight: "800" },
  chatBtn: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    backgroundColor: "#0ea5a4",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  chatBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a", marginBottom: 10 },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    shadowColor: "#0f172a",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  code: { fontSize: 15, fontWeight: "800", color: "#0f172a", letterSpacing: 0.5 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  meta: { fontSize: 12, color: "#64748b", marginTop: 4 },
  drugList: { marginTop: 12, gap: 8 },
  drugRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  drugName: { fontSize: 14, color: "#0f172a", fontWeight: "600", flex: 1 },
  drugDose: { fontSize: 12, color: "#64748b" },
  empty: { textAlign: "center", color: "#94a3b8", marginTop: 40 },
});
