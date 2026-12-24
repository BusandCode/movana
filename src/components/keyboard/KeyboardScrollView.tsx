import {
  type ComponentRef,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
} from "react";
import { ScrollView, type ScrollViewProps, StyleSheet, TextInput, View } from "react-native";

const FocusContext = createContext<() => void>(() => undefined);

/** Call when a box is tapped, so the page can bring it into view. */
export const useFocusReveal = () => useContext(FocusContext);

/** Space kept between the box being typed in and the edge of the page. */
const SPACE = 24;

/** A scrolling page that moves the box being typed in to where it can be seen. */
export function KeyboardScrollView({
  children,
  style,
  ...rest
}: ScrollViewProps & { children: ReactNode }) {
  const page = useRef<ComponentRef<typeof View>>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);

  const reveal = useCallback(() => {
    const input = TextInput.State.currentlyFocusedInput();
    if (!input) return;
    page.current?.measureInWindow((_pageX, pageTop, _pageWidth, pageHeight) => {
      input.measureInWindow((_x, top, _width, height) => {
        const below = top + height + SPACE - (pageTop + pageHeight);
        const above = pageTop + SPACE - top;
        // A tall box shows its top rather than its end.
        const move = below > 0 ? Math.min(below, -above) : -Math.max(above, 0);
        if (move !== 0) scroller.current?.scrollTo({ y: Math.max(0, offset.current + move) });
      });
    });
  }, []);

  return (
    <FocusContext.Provider value={reveal}>
      {/* The page gets shorter when the keyboard opens, which is the moment to look again. */}
      <View ref={page} collapsable={false} style={[styles.page, style]} onLayout={reveal}>
        <ScrollView
          ref={scroller}
          style={styles.page}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          scrollEventThrottle={16}
          {...rest}
          onScroll={(event) => {
            offset.current = event.nativeEvent.contentOffset.y;
          }}
        >
          {children}
        </ScrollView>
      </View>
    </FocusContext.Provider>
  );
}

const styles = StyleSheet.create({ page: { flex: 1 } });
