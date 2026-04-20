import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../src/api/client";
import { useAuth } from "../src/context/AuthContext";

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("E-posta ve şifre gereklidir.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const user = await api.login(email, password);
      setUser(user);
      const route =
        user.role === "doctor" ? "/doctor" : user.role === "pharmacist" ? "/pharmacy" : "/patient";
      router.replace(route);
    } catch (e: any) {
      setError(e?.message ?? "Giriş başarısız.");
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (e: string) => {
    setEmail(e);
    setPassword("1234");
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          testID="login-screen"
        >
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Ionicons name="pulse" size={26} color="#fff" />
            </View>
            <Text style={styles.brand}>E-Reçete</Text>
            <Text style={styles.tag}>Hesabınıza giriş yapın</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>E-posta</Text>
            <View style={styles.inputRow}>
              <Ionicons name="mail-outline" size={18} color="#64748b" />
              <TextInput
                testID="login-email-input"
                style={styles.input}
                placeholder="ornek@demo.com"
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <Text style={[styles.label, { marginTop: 12 }]}>Şifre</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={18} color="#64748b" />
              <TextInput
                testID="login-password-input"
                style={styles.input}
                placeholder="••••"
                placeholderTextColor="#94a3b8"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={handleLogin}
              />
            </View>

            {error && (
              <View style={styles.errorBox} testID="login-error">
                <Ionicons name="alert-circle" size={14} color="#dc2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              testID="login-submit-btn"
              style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>Giriş Yap</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.demoCard}>
            <Text style={styles.demoTitle}>Hızlı Demo Girişi</Text>
            <Text style={styles.demoSub}>Şifre: 1234 (tümü için)</Text>
            <View style={styles.demoRow}>
              {[
                { k: "doctor@demo.com", label: "Doktor", icon: "medkit" as const, color: "#0ea5a4" },
                { k: "patient@demo.com", label: "Hasta", icon: "person" as const, color: "#3b82f6" },
                { k: "pharma@demo.com", label: "Eczacı", icon: "storefront" as const, color: "#f59e0b" },
              ].map((d) => (
                <TouchableOpacity
                  key={d.k}
                  testID={`demo-${d.label.toLowerCase()}-btn`}
                  style={[styles.demoChip, { borderColor: d.color }]}
                  onPress={() => quickFill(d.k)}
                  activeOpacity={0.8}
                >
                  <Ionicons name={d.icon} size={16} color={d.color} />
                  <Text style={[styles.demoChipText, { color: d.color }]}>{d.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={styles.footer}>
            {api.isReal ? "Bağlı: gerçek backend" : "Bağlı: mock API (Phase 1-3 MVP)"}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f8fafc" },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { alignItems: "center", paddingTop: 20, paddingBottom: 28 },
  logoBadge: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: "#0ea5a4", alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  brand: { fontSize: 26, fontWeight: "800", color: "#0f172a", letterSpacing: -0.5 },
  tag: { fontSize: 13, color: "#64748b", marginTop: 4 },
  card: {
    backgroundColor: "#fff", padding: 20, borderRadius: 16,
    shadowColor: "#0f172a", shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  label: { fontSize: 12, fontWeight: "700", color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  inputRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#f1f5f9", paddingHorizontal: 12, borderRadius: 12,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: "#0f172a" },
  errorBox: {
    flexDirection: "row", gap: 6, alignItems: "center",
    marginTop: 12, padding: 10, backgroundColor: "#fef2f2", borderRadius: 8,
  },
  errorText: { color: "#dc2626", fontSize: 12, flex: 1 },
  primaryBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: "#0ea5a4", paddingVertical: 14, borderRadius: 12, marginTop: 20,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  demoCard: {
    marginTop: 20, padding: 16, backgroundColor: "#fff", borderRadius: 16,
    borderWidth: 1, borderColor: "#e2e8f0",
  },
  demoTitle: { fontSize: 13, fontWeight: "700", color: "#0f172a" },
  demoSub: { fontSize: 11, color: "#94a3b8", marginTop: 2 },
  demoRow: { flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" },
  demoChip: {
    flexDirection: "row", gap: 6, alignItems: "center",
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1,
  },
  demoChipText: { fontSize: 12, fontWeight: "700" },
  footer: { textAlign: "center", color: "#94a3b8", fontSize: 11, marginTop: 20 },
});
