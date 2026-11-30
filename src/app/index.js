import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, StatusBar, StyleSheet, View } from "react-native";

import LogoSvg from "../../assets/images/logo.svg";
import { userService } from "../services/endpoints";
import { getAppState, getToken } from "../services/session";
import { log, logError } from "../services/logger";

export default function SplashScreen() {
  const router = useRouter();
  // The native splash (app.json) already shows this same logo, at the same size
  // and position, on the same background. So the logo stays still here and only
  // the name fades in; animating the logo too would make it vanish and reappear.
  const [fadeAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    const determineRoute = async () => {
      // Minimum display timer so splash is visible and smooth (1.8s)
      const splashDelay = new Promise((resolve) => setTimeout(resolve, 1800));

      try {
        const [hasOnboarded, token] = await Promise.all([
          AsyncStorage.getItem("already_onboarded"),
          getToken(),
          splashDelay,
        ]);

        // Restore an existing session: verify the token is still valid.
        if (token) {
          try {
            await userService.getMe();
            const state = await getAppState();
            router.replace(state.onboardingComplete === false ? "/profile-setup" : "/(tabs)");
            return;
          } catch (err) {
            logError("index", "validate stored session (getMe)", err);
            // 401 → interceptor already cleared the token; anything else
            // (offline) → still let them in with the cached session.
            if (err?.response?.status !== 401) {
              router.replace("/(tabs)");
              return;
            }
          }
        }

        log("index", "Routing", { hasOnboarded, hasToken: !!token });

        if (hasOnboarded === "true") {
          router.replace("/login");
        } else {
          router.replace("/onboarding");
        }
      } catch (e) {
        logError("index", "determineRoute", e);
        await splashDelay;
        router.replace("/onboarding");
      }
    };

    determineRoute();
  }, [fadeAnim, router]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9F9FB" />

      <LogoSvg width={110} height={110} fill="#7A1380" />
      <Animated.Text style={[styles.brandTitle, { opacity: fadeAnim }]}>
        SkillBridge
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9F9FB", // crisp clean off-white background from design
    alignItems: "center",
    justifyContent: "center",
  },
  // Placed under the centred logo (half of its 110px height + a gap) without
  // moving the logo, so it sits exactly where the native splash drew it.
  brandTitle: {
    position: "absolute",
    top: "50%",
    marginTop: 73,
    fontSize: 26,
    fontWeight: "800",
    color: "#7A1380", // matching signature purple brand color
    letterSpacing: -0.5,
  },
});
