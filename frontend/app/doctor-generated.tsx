import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Share, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/context/AuthContext";

export default function DoctorGeneratedScreen() {
  const router = useRouter();
  const { lastRx } = useAuth();

  if (!lastRx) {
    return (
      <View style={styles.empty} testID="no-rx">
        <Ionicons name="document-outline" size={44} color="#94a3b8" />
        <Text style={styles.emptyText}>Henüz reçete oluşturulmadı.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/doctor")}>
          <Text style={styles.backBtnText}>Doktor Paneline Dön</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const total = lastRx.drugs.reduce((s, d) => s + d.unitPrice * d.quantity, 0);

  const share = async () => {
    try {
      await Share.share({
        message: `E-Reçete Kodu: ${lastRx.code}\nHasta: ${lastRx.patientName}\nDoktor: ${lastRx.doctorName}`,
      });
    } catch {
      Alert.alert("Paylaşım başarısız");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} testID="rx-generated-screen">
      <View style={styles.successIcon}>
        <Ionicons name="checkmark-circle" size={64} color="#16a34a" />
      </View>
      <Text style={styles.title}>Reçete Oluşturuldu</Text>
      <Text style={styles.sub}>Hastanıza kodu iletin; eczanede bu kodla ilaçları alabilir.</Text>

      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Reçete Kodu</Text>
        <Text style={styles.code} testID="generated-code">{lastRx.code}</Text>
        <View style={styles.fakeQr}>
          {Array.from({ length: 64 }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.qrDot,
                { backgroundColor: (i * 7 + lastRx.code.length) % 3 === 0 ? "#0f172a" : "transparent" },
              ]}
            />
          ))}
        </View>
        <TouchableOpacity style={styles.shareBtn} onPress={share} testID="share-rx-btn">
          <Ionicons name="share-social" size={18} color="#fff" />
          <Text style={styles.shareBtnText}>Kodu Paylaş</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Reçete Özeti</Text>
        <Text style={styles.summaryMeta}>Hasta: {lastRx.patientName}</Text>
        <Text style={styles.summaryMeta}>Tarih: {lastRx.issuedAt}</Text>
        {lastRx.drugs.map((d) => (
          <View key={d.id} style={styles.row}>
            <Ionicons name="medkit-outline" size={16} color="#0ea5a4" />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>{d.name}</Text>
              <Text style={styles.rowDose}>{d.dosage} • {d.quantity} adet</Text>
            </View>
            <Text style={styles.rowPrice}>₺{d.unitPrice * d.quantity}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Toplam</Text>
          <Text style={styles.totalValue}>₺{total}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/doctor")} testID="back-home-btn">
        <Text style={styles.backBtnText}>Yeni Reçete İçin Geri Dön</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, alignItems: "center", backgroundColor: "#f8fafc", gap: 14, paddingBottom: 40 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12, backgroundColor: "#f8fafc" },
  emptyText: { fontSize: 14, color: "#64748b" },
  successIcon: { marginTop: 14 },
  title: { fontSize: 22, fontWeight: "800", color: "#0f172a" },
  sub: { fontSize: 13, color: "#64748b", textAlign: "center", marginBottom: 10 },
  codeCard: {
    backgroundColor: "#fff", padding: 20, borderRadius: 16, alignItems: "center", width: "100%",
    shadowColor: "#0f172a", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  codeLabel: { fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, fontWeight: "700" },
  code: { fontSize: 28, fontWeight: "800", color: "#0ea5a4", letterSpacing: 2, marginTop: 6, fontFamily: "monospace" },
  fakeQr: {
    width: 160, height: 160, marginVertical: 16, flexDirection: "row", flexWrap: "wrap",
    borderWidth: 4, borderColor: "#0f172a", padding: 4,
  },
  qrDot: { width: 16, height: 16 },
  shareBtn: {
    flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
    backgroundColor: "#0f172a", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10,
  },
  shareBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  summary: {
    backgroundColor: "#fff", padding: 16, borderRadius: 14, width: "100%", gap: 8,
    shadowColor: "#0f172a", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  summaryTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  summaryMeta: { fontSize: 12, color: "#64748b" },
  row: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingTop: 8, borderTopWidth: 1, borderTopColor: "#f1f5f9",
  },
  rowName: { fontSize: 13, fontWeight: "700", color: "#0f172a" },
  rowDose: { fontSize: 11, color: "#64748b", marginTop: 2 },
  rowPrice: { fontSize: 13, fontWeight: "700", color: "#0f172a" },
  totalRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 10, borderTopWidth: 1, borderTopColor: "#e2e8f0",
  },
  totalLabel: { fontSize: 13, color: "#64748b", fontWeight: "700" },
  totalValue: { fontSize: 18, fontWeight: "800", color: "#0f172a" },
  backBtn: {
    paddingVertical: 14, paddingHorizontal: 24, backgroundColor: "#0ea5a4", borderRadius: 12,
  },
  backBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
