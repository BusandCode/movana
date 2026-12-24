import { useState } from "react";
import { Stack } from "expo-router";
import {
  useFonts,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/authStore";
import { useRestoredSession } from "@/features/auth/useRestoredSession";
import { CustomerSession } from "@/features/session/CustomerSession";
import { LoadProblem } from "@/components/ui/Notice";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import { AnimatedSplash } from "@/components/AnimatedSplash";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  const [splashDone, setSplashDone] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { isReady, problem, restore } = useRestoredSession();

  if (!splashDone) {
    return (
      <AnimatedSplash isReady={fontsLoaded && isReady} onAnimationComplete={() => setSplashDone(true)} />
    );
  }

  if (problem) return <LoadProblem message={problem} onRetry={restore} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontFamily: fonts.bold, fontSize: fontSize.lg },
        }}
      >
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="help-support" />
          <Stack.Screen
            name="verify-email"
            options={{ headerShown: true, title: "Confirm Your Email" }}
          />
          <Stack.Screen name="edit-name" options={{ headerShown: true, title: "Your Name" }} />
          <Stack.Screen name="send/index" options={{ headerShown: true, title: "Send a Parcel" }} />
          {/* No swipe back here: it would fight with moving the map. */}
          <Stack.Screen name="send/place" options={{ headerShown: true, gestureEnabled: false }} />
          <Stack.Screen name="delivery/[id]" options={{ headerShown: true, title: "Your Delivery" }} />
        </Stack.Protected>
      </Stack>
      {isAuthenticated && <CustomerSession />}
    </SafeAreaProvider>
  );
}
