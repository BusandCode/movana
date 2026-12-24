import { type ReactElement, type ReactNode, useRef } from "react";
import { type RefreshControlProps, StyleSheet, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardScrollView } from "@/components/keyboard/KeyboardScrollView";
import { useKeyboardOverlap, type ViewRef } from "@/components/keyboard/useKeyboardOverlap";
import { colors } from "@/constants/colors";

interface ScreenProps {
  children: ReactNode;
  /** Set false for screens that manage their own scrolling (e.g. FlatList) or need a static layout (e.g. maps). */
  scroll?: boolean;
  contentContainerStyle?: ViewStyle;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Stays at the bottom while the rest scrolls. */
  footer?: ReactNode;
  /** Blue behind the status bar, for screens that open with a blue header. */
  hasBlueTop?: boolean;
  /** Screens with a title bar already have the space at the top. */
  hasTitleBar?: boolean;
}

/**
 * Every top-level tab/auth screen should render inside this.
 * The safe-area inset lives on a fixed outer View, NOT inside the scrollable
 * content — that's what stops content from sliding up behind the status bar
 * when scrolling, and keeps the top inset visually anchored.
 *
 * The keyboard never covers it: the page ends where the keyboard starts, the
 * footer sits on top of it, and the box being typed in is scrolled into view.
 */
export function Screen({
  children,
  scroll = true,
  contentContainerStyle,
  refreshControl,
  footer,
  hasBlueTop = false,
  hasTitleBar = false,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const rootView = useRef<ViewRef>(null);
  const keyboard = useKeyboardOverlap(rootView);
  const root = [
    styles.root,
    { paddingTop: hasTitleBar ? 0 : insets.top, paddingBottom: keyboard },
    hasBlueTop && { backgroundColor: colors.primary },
  ];

  return (
    <View ref={rootView} collapsable={false} style={root}>
      {scroll ? (
        <KeyboardScrollView
          style={styles.body}
          contentContainerStyle={[styles.defaultPadding, contentContainerStyle]}
          refreshControl={refreshControl}
        >
          {/* Keeps the blue going when the page is pulled down. */}
          {hasBlueTop && <View style={styles.blueAbove} />}
          {children}
        </KeyboardScrollView>
      ) : (
        <View style={[styles.body, contentContainerStyle]}>{children}</View>
      )}
      {footer && (
        <View
          style={[styles.footer, { paddingBottom: keyboard > 0 ? 12 : Math.max(insets.bottom, 16) }]}
        >
          {footer}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, backgroundColor: colors.background },
  defaultPadding: { paddingHorizontal: 20 },
  blueAbove: {
    position: "absolute",
    top: -600,
    left: 0,
    right: 0,
    height: 600,
    backgroundColor: colors.primary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    gap: 10,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
