import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/context/AuthContext";
import { api } from "../src/api/client";
import { DRUG_CATALOG } from "../src/api/mockApi";

type DrugInput = { name: string; dosage: string; quantity: string; unitPrice: string };

const emptyDrug: DrugInput = { name: "", dosage: "", quantity: "", unitPrice: "" };

export default function DoctorCreateScreen() {
  const router = useRouter();
  const { user, patient, setLastRx } = useAuth();
  const [drugs, setDrugs] = useState<DrugInput[]>([{ ...emptyDrug }]);
  const [loading, setLoading] = useState(false);
  const [activeSuggestIdx, setActiveSuggestIdx] = useState<number | null>(null);

  const update = (i: number, key: keyof DrugInput, v: string) => {
    setDrugs((arr) => arr.map((d, idx) => (idx === i ? { ...d, [key]: v } : d)));
  };

  const addRow = () => setDrugs((a) => [...a, { ...emptyDrug }]);
  const removeRow = (i: number) => setDrugs((a) => a.filter((_, idx) => idx !== i));

  const submit = async () => {
    if (!user || !patient) {
      Alert.alert("Hata", "Önce hasta sorgulayın.");
      return;
    }
    const parsed = drugs
      .filter((d) => d.name.trim())
      .map((d) => ({
        name: d.name.trim(),
        dosage: d.dosage.trim() || "Hekim önerisine göre",
        quantity: Number(d.quantity) || 1,
        unitPrice: Number(d.unitPrice) || 0,
      }));
    if (parsed.length === 0) {
      Alert.alert("Hata", "En az bir ilaç girmelisiniz.");
      return;
    }
    setLoading(true);
    try {
      const rx = await api.createPrescription(user, patient, parsed);
      setLastRx(rx);
      router.replace("/doctor-generated");
    } catch (e: any) {
      Alert.alert("Hata", e?.message ?? "Reçete oluşturulamadı.");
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
        testID="doctor-create-screen"
      >
        <View style={styles.patientBar}>
          <Ionicons name="person-circle" size={22} color="#0ea5a4" />
          <Text style={styles.patientBarText}>
            {patient ? `${patient.name} • TC ${patient.tc}` : "Hasta seçilmedi"}
          </Text>
        </View>

        <Text style={styles.title}>Yeni E-Reçete</Text>
        <Text style={styles.sub}>Her ilaç için isim, doz ve miktar girin</Text>

        {drugs.map((d, i) => (
          <View key={i} style={styles.drugCard} testID={`drug-row-${i}`}>
            <View style={styles.drugHeader}>
              <Text style={styles.drugIdx}>İlaç #{i + 1}</Text>
              {drugs.length > 1 && (
                <TouchableOpacity onPress={() => removeRow(i)} testID={`remove-drug-${i}`}>
                  <Ionicons name="trash-outline" size={18} color="#dc2626" />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              testID={`drug-name-${i}`}
              style={styles.field}
              placeholder="İlaç adı (örn. Amoxicillin 500mg)"
              placeholderTextColor="#94a3b8"
              value={d.name}
              onChangeText={(v) => {
                update(i, "name", v);
                setActiveSuggestIdx(i);
              }}
              onFocus={() => setActiveSuggestIdx(i)}
            />

            {activeSuggestIdx === i && d.name.length > 0 && d.name.length < 20 && (
              <View style={styles.suggestBox}>
                {DRUG_CATALOG.filter((c) => c.toLowerCase().includes(d.name.toLowerCase()))
                  .slice(0, 3)
                  .map((s) => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => {
                        update(i, "name", s);
                        setActiveSuggestIdx(null);
                      }}
                      style={styles.suggestItem}
                    >
                      <Ionicons name="medkit-outline" size={14} color="#0ea5a4" />
                      <Text style={styles.suggestText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
              </View>
            )}

            <TextInput
              testID={`drug-dosage-${i}`}
              style={styles.field}
              placeholder="Doz (örn. 1x3, 7 gün)"
              placeholderTextColor="#94a3b8"
              value={d.dosage}
              onChangeText={(v) => update(i, "dosage", v)}
            />

            <View style={styles.twoCol}>
              <TextInput
                testID={`drug-qty-${i}`}
                style={[styles.field, { flex: 1 }]}
                placeholder="Adet"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                value={d.quantity}
                onChangeText={(v) => update(i, "quantity", v)}
              />
              <TextInput
                testID={`drug-price-${i}`}
                style={[styles.field, { flex: 1 }]}
                placeholder="Birim fiyat (₺)"
                placeholderTextColor="#94a3b8"
                keyboardType="number-pad"
                value={d.unitPrice}
                onChangeText={(v) => update(i, "unitPrice", v)}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.addBtn} onPress={addRow} testID="add-drug-btn">
          <Ionicons name="add" size={18} color="#0ea5a4" />
          <Text style={styles.addBtnText}>İlaç Ekle</Text>
        </TouchableOpacity>

        <TouchableOpacity
          testID="generate-rx-btn"
          style={[styles.submitBtn, loading && { opacity: 0.7 }]}
          onPress={submit}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="qr-code" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>Reçeteyi Oluştur ve Kod Üret</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  scroll: { padding: 20, paddingBottom: 40, gap: 14 },
  patientBar: {
    flexDirection: "row", gap: 8, alignItems: "center",
    backgroundColor: "#ecfeff", padding: 10, borderRadius: 10,
    borderWidth: 1, borderColor: "#cffafe",
  },
  patientBarText: { color: "#0ea5a4", fontWeight: "700", fontSize: 13 },
  title: { fontSize: 20, fontWeight: "800", color: "#0f172a", marginTop: 6 },
  sub: { fontSize: 12, color: "#64748b", marginBottom: 4 },
  drugCard: {
    backgroundColor: "#fff", padding: 14, borderRadius: 14, gap: 10,
    shadowColor: "#0f172a", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  drugHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  drugIdx: { fontSize: 12, fontWeight: "800", color: "#0ea5a4", textTransform: "uppercase", letterSpacing: 0.5 },
  field: {
    backgroundColor: "#f1f5f9", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 14, color: "#0f172a",
  },
  twoCol: { flexDirection: "row", gap: 10 },
  suggestBox: {
    backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#e2e8f0",
    marginTop: -4,
  },
  suggestItem: {
    flexDirection: "row", gap: 8, alignItems: "center",
    paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#f1f5f9",
  },
  suggestText: { fontSize: 13, color: "#0f172a" },
  addBtn: {
    flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center",
    paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: "#0ea5a4",
    borderStyle: "dashed", backgroundColor: "#ecfeff",
  },
  addBtnText: { color: "#0ea5a4", fontWeight: "700", fontSize: 13 },
  submitBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: "#0ea5a4", paddingVertical: 16, borderRadius: 12, marginTop: 6,
  },
  submitBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
