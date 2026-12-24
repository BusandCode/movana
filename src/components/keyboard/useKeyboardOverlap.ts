import { type ComponentRef, type RefObject, useEffect, useState } from "react";
import { Keyboard, type KeyboardEvent, Platform, type View } from "react-native";

// iPhones say so before the keyboard moves, so the screen can move with it.
const SHOW = Platform.OS === "ios" ? "keyboardWillChangeFrame" : "keyboardDidShow";
const HIDE = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

export type ViewRef = ComponentRef<typeof View>;

/**
 * How much of a view the keyboard covers. Measured, so title bars, tab bars and
 * phones that shrink the window by themselves all come out right.
 */
export function useKeyboardOverlap(view: RefObject<ViewRef | null>): number {
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    const change = (event: KeyboardEvent, next: number) => {
      Keyboard.scheduleLayoutAnimation(event);
      setOverlap(next);
    };
    const show = Keyboard.addListener(SHOW, (event) => {
      view.current?.measureInWindow((_x, y, _width, height) => {
        change(event, Math.max(0, Math.round(y + height - event.endCoordinates.screenY)));
      });
    });
    const hide = Keyboard.addListener(HIDE, (event) => change(event, 0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [view]);

  return overlap;
}
