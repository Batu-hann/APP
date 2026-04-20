import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: "#ffffff" },
            headerTitleStyle: { color: "#0f172a", fontWeight: "700" },
            headerTintColor: "#0ea5a4",
            contentStyle: { backgroundColor: "#f8fafc" },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="doctor" options={{ title: "Doktor Paneli" }} />
          <Stack.Screen name="doctor-create" options={{ title: "Reçete Oluştur" }} />
          <Stack.Screen name="doctor-generated" options={{ title: "Reçete Kodu" }} />
          <Stack.Screen name="patient" options={{ title: "Hasta Paneli" }} />
          <Stack.Screen name="pharmacy" options={{ title: "Eczane Satış" }} />
          <Stack.Screen name="ai-chat" options={{ title: "Sağlık Asistanı" }} />
        </Stack>
      </SafeAreaProvider>
    </AuthProvider>
  );
}
