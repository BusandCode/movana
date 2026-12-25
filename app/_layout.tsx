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
import { CustomerSession } from "@/customer/features/session/CustomerSession";
import { RiderOverlays } from "@/rider/components/overlays/RiderOverlays";
import { RiderSession } from "@/rider/features/session/RiderSession";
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
  const isCustomer = useAuthStore((s) => s.customer !== null);
  const isRider = useAuthStore((s) => s.rider !== null);
  const isSignedIn = isCustomer || isRider;
  // Where everyone goes after signing in or out, or on asking for a screen that isn't theirs.
  const signIn = { name: "(auth)", params: { screen: "login" } };
  const home = isRider ? "rider/(tabs)" : isCustomer ? "customer/(tabs)" : signIn;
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
        <Stack.Protected guard={!isSignedIn} redirectTo={home}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected guard={isCustomer} redirectTo={home}>
          <Stack.Screen name="customer/(tabs)" />
          <Stack.Screen name="customer/edit-name" options={{ headerShown: true, title: "Your Name" }} />
          <Stack.Screen
            name="customer/send/index"
            options={{ headerShown: true, title: "Send a Parcel" }}
          />
          {/* No swipe back here: it would fight with moving the map. */}
          <Stack.Screen
            name="customer/send/place"
            options={{ headerShown: true, gestureEnabled: false }}
          />
          <Stack.Screen
            name="customer/delivery/[id]"
            options={{ headerShown: true, title: "Your Delivery" }}
          />
        </Stack.Protected>

        <Stack.Protected guard={isRider} redirectTo={home}>
          <Stack.Screen name="rider/(tabs)" />
          {/* No swipe back here: it would fight with sliding to confirm a step. */}
          <Stack.Screen
            name="rider/delivery/[id]"
            options={{ headerShown: true, title: "Delivery Details", gestureEnabled: false }}
          />
          <Stack.Screen
            name="rider/delivery/navigate"
            options={{ headerShown: true, title: "Navigate" }}
          />
          <Stack.Screen
            name="rider/delivery/proof-of-delivery"
            options={{ headerShown: true, title: "Proof of Delivery" }}
          />
          <Stack.Screen
            name="rider/onboarding/vehicle-info"
            options={{ headerShown: true, title: "Vehicle Info" }}
          />
          <Stack.Screen
            name="rider/onboarding/documents-upload"
            options={{ headerShown: true, title: "Documents" }}
          />
          <Stack.Screen
            name="rider/onboarding/bank-info"
            options={{ headerShown: true, title: "Bank Info" }}
          />
        </Stack.Protected>

        <Stack.Protected guard={isSignedIn} redirectTo={home}>
          <Stack.Screen name="notifications" />
          <Stack.Screen name="help-support" />
          <Stack.Screen
            name="verify-email"
            options={{ headerShown: true, title: "Confirm Your Email" }}
          />
        </Stack.Protected>

        <Stack.Screen name="index" />
      </Stack>
      {isCustomer && <CustomerSession />}
      {isRider && <RiderSession />}
      {isRider && <RiderOverlays />}
    </SafeAreaProvider>
  );
}
