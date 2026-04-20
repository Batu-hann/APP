import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  mockGetPrescriptionByCode,
  mockProcessSale,
  Prescription,
} from "../src/api/mockApi";

export default function PharmacyScreen() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [rx, setRx] = useState<Prescription | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState<{ total: number; receipt: string } | null>(
    null
  );

  const fetchRx = async () => {
    if (!code.trim()) {
      setError("Lütfen bir reçete kodu girin.");
      return;
    }
    setLoading(true);
    setError(null);
    setRx(null);
    setCompleted(null);
    try {
      const data = await mockGetPrescriptionByCode(code);
      setRx(data);
    } catch (e: any) {
      setError(e?.message ?? "Bilinmeyen hata");
    } finally {
      setLoading(false);
    }
  };

  const confirmSale = () => {
    if (!rx) return;
    Alert.alert(
      "Satışı Onayla",
      `${rx.patientName} için ${rx.drugs.length} ilaç satışı işlenecek. Stoktan düşülecek. Devam edilsin mi?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Onayla",
          style: "default",
          onPress: async () => {
            setProcessing(true);
            try {
              const res = await mockProcessSale(rx.code);
              setCompleted({ total: res.total, receipt: res.receipt });
              setRx(null);
            } catch (e: any) {
              Alert.alert("Hata", e?.message ?? "Satış işlenemedi.");
            } finally {
              setProcessing(false);
            }
          },
        },
      ]
    );
  };

  const total = rx?.drugs.reduce((s, d) => s + d.unitPrice * d.quantity, 0) ?? 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        testID="pharmacy-screen"
      >
        <View style={styles.searchCard}>
          <Text style={styles.label}>Reçete Kodu</Text>
          <View style={styles.inputRow}>
            <Ionicons name="barcode-outline" size={20} color="#64748b" />
            <TextInput
              testID="rx-code-input"
              style={styles.input}
              placeholder="örn. RX-2026-001"
              placeholderTextColor="#94a3b8"
              autoCapitalize="characters"
              autoCorrect={false}
              value={code}
              onChangeText={setCode}
              onSubmitEditing={fetchRx}
            />
          </View>
          <TouchableOpacity
            testID="rx-fetch-btn"
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            onPress={fetchRx}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="search" size={18} color="#fff" />
                <Text style={styles.primaryBtnText}>Reçeteyi Getir</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.hintBox}>
            <Ionicons name="information-circle-outline" size={14} color="#0ea5a4" />
            <Text style={styles.hint}>Demo kod: <Text style={styles.bold}>RX-2026-001</Text></Text>
          </View>

          {error && (
            <View style={styles.errorBox} testID="rx-error">
              <Ionicons name="alert-circle" size={16} color="#dc2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </View>

        {rx && (
          <View style={styles.rxCard} testID="rx-detail">
            <View style={styles.rxHead}>
              <View>
                <Text style={styles.rxCode}>{rx.code}</Text>
                <Text style={styles.rxMeta}>{rx.patientName} • TC {rx.patientTC}</Text>
                <Text style={styles.rxMeta}>{rx.doctorName} • {rx.issuedAt}</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>AKTİF</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>İlaçlar</Text>
            {rx.drugs.map((d) => (
              <View key={d.id} style={styles.drugItem}>
                <View style={styles.drugIcon}>
                  <Ionicons name="medkit" size={18} color="#0ea5a4" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.drugName}>{d.name}</Text>
                  <Text style={styles.drugDose}>{d.dosage}</Text>
                  <Text style={styles.drugQty}>
                    Adet: {d.quantity} • Birim: ₺{d.unitPrice}
                  </Text>
                </View>
                <Text style={styles.drugLine}>₺{d.unitPrice * d.quantity}</Text>
              </View>
            ))}

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Toplam</Text>
              <Text style={styles.totalValue}>₺{total}</Text>
            </View>

            <TouchableOpacity
              testID="confirm-sale-btn"
              style={[styles.confirmBtn, processing && { opacity: 0.7 }]}
              onPress={confirmSale}
              disabled={processing}
              activeOpacity={0.85}
            >
              {processing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.confirmBtnText}>Satışı Onayla & Stok Düş</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {completed && (
          <View style={styles.successCard} testID="sale-success">
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={28} color="#fff" />
            </View>
            <Text style={styles.successTitle}>Satış Tamamlandı</Text>
            <Text style={styles.successMeta}>Fiş: {completed.receipt}</Text>
            <Text style={styles.successTotal}>Tahsil edilen: ₺{completed.total}</Text>
            <Text style={styles.successNote}>
              Backend üzerinde ACID transaction ile stok düşüşü yapıldı.
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  searchCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    shadowColor: "#0f172a",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  label: { fontSize: 13, fontWeight: "700", color: "#0f172a", marginBottom: 8 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: "#0f172a" },
  primaryBtn: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0ea5a4",
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  hintBox: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    marginTop: 12,
  },
  hint: { fontSize: 12, color: "#64748b" },
  bold: { fontWeight: "700", color: "#0f172a" },
  errorBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginTop: 12,
    padding: 10,
    backgroundColor: "#fef2f2",
    borderRadius: 8,
  },
  errorText: { color: "#dc2626", fontSize: 13, flex: 1 },
  rxCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    shadowColor: "#0f172a",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  rxHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  rxCode: { fontSize: 18, fontWeight: "800", color: "#0f172a", letterSpacing: 0.5 },
  rxMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
  activeBadge: {
    backgroundColor: "#0ea5a41A",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeBadgeText: { color: "#0ea5a4", fontSize: 11, fontWeight: "800" },
  sectionLabel: { fontSize: 13, fontWeight: "700", color: "#0f172a", marginBottom: 10 },
  drugItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  drugIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0ea5a41A",
    alignItems: "center",
    justifyContent: "center",
  },
  drugName: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  drugDose: { fontSize: 12, color: "#64748b", marginTop: 2 },
  drugQty: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
  drugLine: { fontSize: 14, fontWeight: "700", color: "#0f172a" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  totalLabel: { fontSize: 14, color: "#64748b", fontWeight: "600" },
  totalValue: { fontSize: 20, fontWeight: "800", color: "#0f172a" },
  confirmBtn: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#16a34a",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 14,
  },
  confirmBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  successCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    gap: 6,
    shadowColor: "#16a34a",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  successIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#16a34a",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  successTitle: { fontSize: 18, fontWeight: "800", color: "#0f172a" },
  successMeta: { fontSize: 12, color: "#64748b" },
  successTotal: { fontSize: 20, fontWeight: "800", color: "#16a34a", marginTop: 4 },
  successNote: { fontSize: 11, color: "#94a3b8", textAlign: "center", marginTop: 6 },
});
