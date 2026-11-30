import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// An honest placeholder for features that are planned but not built yet, so
// the app never advertises prices, partners or results it can't deliver.
export default function ComingSoon({ title, message }) {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF8FC" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={12}>
          <Feather name="chevron-left" size={26} color="#731F94" />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <View style={styles.iconCircle}>
          <Feather name="clock" size={30} color="#731F94" />
        </View>
        <Text style={styles.badge}>COMING SOON</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.88}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Go back</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FAF8FC" },
  header: { paddingHorizontal: 16, paddingTop: 8 },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#F5EEFC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  badge: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: "#731F94",
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#131B2A",
    textAlign: "center",
    marginBottom: 10,
  },
  message: {
    fontSize: 14,
    lineHeight: 21,
    color: "#655B6E",
    textAlign: "center",
    marginBottom: 28,
  },
  button: {
    height: 48,
    paddingHorizontal: 32,
    borderRadius: 14,
    backgroundColor: "#731F94",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 15, fontWeight: "800", color: "#FFFFFF" },
});
