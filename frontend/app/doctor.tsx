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
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/context/AuthContext";
import { api, Patient } from "../src/api/client";

export default function DoctorScreen() {
  const router = useRouter();
  const { user, setPatient } = useAuth();
  const [tc, setTc] = useState("");
  const [loading, setLoading] = useState(false);
  const [patient, setLocalPatient] = useState<Patient | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inquire = async () => {
    if (!tc.trim()) {
      setError("TC numarası giriniz.");
      return;
    }
    setLoading(true);
    setError(null);
    setLocalPatient(null);
    try {
      const p = await api.inquirePatientByTC(tc);
      setLocalPatient(p);
      setPatient(p);
    } catch (e: any) {
      setError(e?.message ?? "Hasta bulunamadı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        testID="doctor-screen"
      >
        <View style={styles.welcome}>
          <Text style={styles.hi}>Merhaba,</Text>
          <Text style={styles.name}>{user?.name ?? "Doktor"}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Hasta Sorgula</Text>
          <Text style={styles.cardSub}>TC kimlik numarası ile hasta bilgilerini getirin</Text>

          <View style={styles.inputRow}>
            <Ionicons name="card-outline" size={18} color="#64748b" />
            <TextInput
              testID="doctor-tc-input"
              style={styles.input}
              placeholder="örn. 33333333333"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              maxLength={11}
              value={tc}
              onChangeText={setTc}
              onSubmitEditing={inquire}
            />
          </View>
          <TouchableOpacity
            testID="doctor-inquire-btn"
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            onPress={inquire}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="search" size={18} color="#fff" />
                <Text style={styles.primaryBtnText}>Hasta Getir</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.hintBox}>
            <Ionicons name="information-circle-outline" size={14} color="#0ea5a4" />
            <Text style={styles.hint}>
              Demo TC: <Text style={styles.bold}>33333333333</Text>, 44444444444, 55555555555
            </Text>
          </View>

          {error && (
            <View style={styles.errorBox} testID="doctor-error">
              <Ionicons name="alert-circle" size={14} color="#dc2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </View>

        {patient && (
          <View style={styles.patientCard} testID="patient-detail">
            <View style={styles.patientHead}>
              <View style={styles.patientAvatar}>
                <Ionicons name="person" size={22} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.patientName}>{patient.name}</Text>
                <Text style={styles.patientMeta}>
                  TC {patient.tc} • {patient.age} y • {patient.gender === "M" ? "Erkek" : "Kadın"}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Alerjiler</Text>
            {patient.allergies.length === 0 ? (
              <Text style={styles.allergyEmpty}>Kayıtlı alerji bulunmuyor</Text>
            ) : (
              <View style={styles.allergyRow}>
                {patient.allergies.map((a) => (
                  <View key={a} style={styles.allergyChip}>
                    <Ionicons name="warning" size={12} color="#dc2626" />
                    <Text style={styles.allergyText}>{a}</Text>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity
              testID="go-create-rx-btn"
              style={styles.createBtn}
              onPress={() => router.push("/doctor-create")}
              activeOpacity={0.85}
            >
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.createBtnText}>E-Reçete Oluştur</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  scroll: { padding: 20, paddingBottom: 40, gap: 16 },
  welcome: { marginBottom: 4 },
  hi: { color: "#64748b", fontSize: 13 },
  name: { color: "#0f172a", fontSize: 22, fontWeight: "800" },
  card: {
    backgroundColor: "#fff", padding: 16, borderRadius: 16,
    shadowColor: "#0f172a", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: "#0f172a" },
  cardSub: { fontSize: 12, color: "#64748b", marginTop: 4, marginBottom: 14 },
  inputRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: "#f1f5f9", paddingHorizontal: 12, borderRadius: 12, marginBottom: 12,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: "#0f172a" },
  primaryBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: "#0ea5a4", paddingVertical: 14, borderRadius: 12,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  hintBox: { flexDirection: "row", gap: 6, alignItems: "center", marginTop: 12 },
  hint: { fontSize: 11, color: "#64748b", flex: 1 },
  bold: { fontWeight: "700", color: "#0f172a" },
  errorBox: {
    flexDirection: "row", gap: 6, alignItems: "center",
    marginTop: 12, padding: 10, backgroundColor: "#fef2f2", borderRadius: 8,
  },
  errorText: { color: "#dc2626", fontSize: 12, flex: 1 },
  patientCard: {
    backgroundColor: "#fff", padding: 16, borderRadius: 16,
    shadowColor: "#0f172a", shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  patientHead: { flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 14 },
  patientAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#0ea5a4", alignItems: "center", justifyContent: "center",
  },
  patientName: { fontSize: 16, fontWeight: "800", color: "#0f172a" },
  patientMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
  sectionLabel: { fontSize: 12, fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  allergyEmpty: { fontSize: 13, color: "#94a3b8", fontStyle: "italic" },
  allergyRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  allergyChip: {
    flexDirection: "row", gap: 4, alignItems: "center",
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: "#fef2f2",
  },
  allergyText: { fontSize: 12, color: "#dc2626", fontWeight: "700" },
  createBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: "#0ea5a4", paddingVertical: 14, borderRadius: 12, marginTop: 18,
  },
  createBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
