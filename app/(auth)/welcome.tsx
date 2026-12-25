import type { ComponentProps } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "@/components/motion/PressableScale";
import { Reveal } from "@/components/motion/Reveal";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/colors";
import { fonts, fontSize } from "@/constants/typography";
import type { Role } from "@/services/session.service";

interface Choice {
  as: Role;
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  text: string;
}

const CHOICES: Choice[] = [
  {
    as: "customer",
    icon: "cube",
    title: "Send parcels",
    text: "See the price first, then follow it live.",
  },
  {
    as: "rider",
    icon: "bicycle",
    title: "Deliver and earn",
    text: "Take deliveries near you, when you want.",
  },
];

export default function WelcomeScreen() {
  return (
    <Screen contentContainerStyle={styles.container}>
      <Image
        source={require("../../assets/images/movana.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>What brings you here?</Text>
      <Text style={styles.subtitle}>This sets up your account.</Text>

      <View style={styles.choices}>
        {CHOICES.map(({ as, icon, title, text }, index) => (
          <Reveal key={as} index={index}>
            <PressableScale
              onPress={() => router.push({ pathname: "/(auth)/register", params: { as } })}
              accessibilityLabel={title}
              style={styles.choice}
            >
              <View style={styles.icon}>
                <Ionicons name={icon} size={28} color={colors.surface} />
              </View>
              <View style={styles.words}>
                <Text style={styles.choiceTitle}>{title}</Text>
                <Text style={styles.choiceText}>{text}</Text>
              </View>
              <Ionicons name="arrow-forward" size={22} color={colors.primary} />
            </PressableScale>
          </Reveal>
        ))}
      </View>

      <Link href="/(auth)/login" style={styles.signIn}>
        <Text style={styles.signInText}>
          Already have an account? <Text style={styles.signInHighlight}>Sign in</Text>
        </Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: "center" },
  logo: { width: 220, height: 88, alignSelf: "center", marginBottom: 20 },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: fontSize.xxl,
    color: colors.textPrimary,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 4,
  },
  choices: { gap: 14, marginTop: 28 },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: `${colors.primary}33`,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  words: { flex: 1, gap: 2 },
  choiceTitle: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary },
  choiceText: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textSecondary },
  signIn: { marginTop: 24, alignSelf: "center", paddingVertical: 10 },
  signInText: { fontFamily: fonts.regular, color: colors.textSecondary, fontSize: fontSize.base },
  signInHighlight: { fontFamily: fonts.semiBold, color: colors.primary },
});
