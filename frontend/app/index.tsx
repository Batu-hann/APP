import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { mockLogin, Role } from "../src/api/mockApi";
import { useAuth } from "../src/context/AuthContext";

type RoleOption = {
  role: Role;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: "/doctor" | "/patient" | "/pharmacy";
};

const OPTIONS: RoleOption[] = [
  {
    role: "doctor",
    title: "Doktor",
    subtitle: "E-reçete oluştur ve kod üret",
    icon: "medkit",
    color: "#0ea5a4",
    route: "/doctor",
  },
  {
    role: "patient",
    title: "Hasta",
    subtitle: "Reçetelerini gör ve AI asistanla sohbet et",
    icon: "person",
    color: "#3b82f6",
    route: "/patient",
  },
  {
    role: "pharmacist",
    title: "Eczacı",
    subtitle: "Reçete kodunu gir, ilaçları gör, satışı onayla",
    icon: "storefront",
    color: "#f59e0b",
    route: "/pharmacy",
  },
];

export default function RoleSelection() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [loadingRole, setLoadingRole] = useState<Role | null>(null);

  const handleSelect = async (opt: RoleOption) => {
    try {
      setLoadingRole(opt.role);
      const user = await mockLogin(opt.role);
      setUser(user);
      router.push(opt.route);
    } catch (e: any) {
      Alert.alert("Giriş hatası", e?.message ?? "Bilinmeyen hata");
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.header} testID="role-selection-screen">
        <View style={styles.logoBadge}>
          <Ionicons name="pulse" size={28} color="#ffffff" />
        </View>
        <Text style={styles.brand}>E-Reçete</Text>
        <Text style={styles.tag}>Sağlık & Eczane Yönetimi</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.sectionTitle}>Rolünüzü seçin</Text>
        <Text style={styles.sectionSub}>
          Demo amaçlı rol seçimi — Phase 2&apos;de gerçek authentication eklenecek.
        </Text>

        <View style={styles.cards}>
          {OPTIONS.map((opt) => {
            const loading = loadingRole === opt.role;
            return (
              <TouchableOpacity
                key={opt.role}
                testID={`role-${opt.role}-btn`}
                activeOpacity={0.85}
                onPress={() => handleSelect(opt)}
                disabled={loadingRole !== null}
                style={[styles.card, { borderLeftColor: opt.color }]}
              >
                <View style={[styles.iconWrap, { backgroundColor: opt.color + "1A" }]}>
                  <Ionicons name={opt.icon} size={26} color={opt.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{opt.title}</Text>
                  <Text style={styles.cardSub}>{opt.subtitle}</Text>
                </View>
                {loading ? (
                  <ActivityIndicator color={opt.color} />
                ) : (
                  <Ionicons name="chevron-forward" size={22} color="#94a3b8" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={styles.footer}>v1.0 • Phase 1 MVP</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    alignItems: "center",
    paddingTop: 32,
    paddingBottom: 24,
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#0ea5a4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  brand: { fontSize: 26, fontWeight: "800", color: "#0f172a", letterSpacing: -0.5 },
  tag: { fontSize: 13, color: "#64748b", marginTop: 4 },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 28 },
  sectionTitle: { fontSize: 20, fontWeight: "700", color: "#0f172a" },
  sectionSub: { fontSize: 13, color: "#64748b", marginTop: 6, lineHeight: 18 },
  cards: { marginTop: 20, gap: 14 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    gap: 14,
    shadowColor: "#0f172a",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
  cardSub: { fontSize: 13, color: "#64748b", marginTop: 2 },
  footer: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 12,
    paddingBottom: 16,
  },
});
