import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { mockAiChat } from "../src/api/mockApi";

type Msg = { id: string; role: "user" | "ai"; text: string };

export default function AiChatScreen() {
  const params = useLocalSearchParams<{ meds?: string }>();
  const activeMeds = (params.meds ? params.meds.split("|") : []).filter(Boolean);

  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "m0",
      role: "ai",
      text:
        activeMeds.length > 0
          ? `Merhaba! Sağlık Asistanınızım. Aktif ilaçlarınızı (${activeMeds.join(
              ", "
            )}) biliyorum. Nasıl yardımcı olabilirim?`
          : "Merhaba! Sağlık Asistanınızım. Nasıl yardımcı olabilirim?",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const userMsg: Msg = { id: `u-${Date.now()}`, role: "user", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setSending(true);
    try {
      const reply = await mockAiChat(text, activeMeds);
      setMessages((m) => [...m, { id: `a-${Date.now()}`, role: "ai", text: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { id: `a-${Date.now()}`, role: "ai", text: "Bir hata oluştu, tekrar deneyin." },
      ]);
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item }: { item: Msg }) => {
    const isUser = item.role === "user";
    return (
      <View
        style={[
          styles.bubbleRow,
          { justifyContent: isUser ? "flex-end" : "flex-start" },
        ]}
      >
        {!isUser && (
          <View style={styles.avatar}>
            <Ionicons name="medical" size={14} color="#fff" />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isUser ? styles.userBubble : styles.aiBubble,
          ]}
        >
          <Text style={[styles.bubbleText, { color: isUser ? "#fff" : "#0f172a" }]}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View style={styles.contextBar} testID="ai-context-bar">
        <Ionicons name="information-circle" size={16} color="#0ea5a4" />
        <Text style={styles.contextText}>
          {activeMeds.length > 0
            ? `Bağlam: ${activeMeds.length} aktif ilaç yüklendi`
            : "Bağlam: Aktif ilaç yok"}
        </Text>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        testID="ai-chat-list"
      />

      {sending && (
        <View style={styles.typing}>
          <ActivityIndicator size="small" color="#0ea5a4" />
          <Text style={styles.typingText}>Asistan yazıyor…</Text>
        </View>
      )}

      <View style={styles.inputBar}>
        <TextInput
          testID="ai-chat-input"
          style={styles.input}
          placeholder="Bir soru yazın…"
          placeholderTextColor="#94a3b8"
          value={input}
          onChangeText={setInput}
          multiline
          onSubmitEditing={send}
        />
        <TouchableOpacity
          testID="ai-chat-send-btn"
          style={[styles.sendBtn, { opacity: input.trim() && !sending ? 1 : 0.5 }]}
          onPress={send}
          disabled={!input.trim() || sending}
          activeOpacity={0.85}
        >
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  contextBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#ecfeff",
    borderBottomWidth: 1,
    borderBottomColor: "#cffafe",
  },
  contextText: { fontSize: 12, color: "#0ea5a4", fontWeight: "600" },
  list: { padding: 16, gap: 10, paddingBottom: 24 },
  bubbleRow: { flexDirection: "row", gap: 8, alignItems: "flex-end" },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#0ea5a4",
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: { maxWidth: "78%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  userBubble: { backgroundColor: "#0ea5a4", borderBottomRightRadius: 4 },
  aiBubble: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 4,
    shadowColor: "#0f172a",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  typing: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  typingText: { fontSize: 12, color: "#64748b" },
  inputBar: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    backgroundColor: "#fff",
    alignItems: "flex-end",
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: "#f1f5f9",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: "#0f172a",
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0ea5a4",
    alignItems: "center",
    justifyContent: "center",
  },
});
