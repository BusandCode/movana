import { useCallback, useEffect, useRef, useState } from "react";
import { isInNigeria, placeService } from "@/customer/services/place.service";
import type { Coordinates, Place } from "@/types/delivery";
import { metresBetween } from "@/customer/utils/distance";

const LAGOS: Coordinates = { latitude: 6.5244, longitude: 3.3792 };
/** Maps report tiny moves of their own, for example when the keyboard opens. */
const SAME_SPOT_M = 25;
/** An address typed by hand stays until the pin is moved further than this. */
const SAME_ADDRESS_M = 300;

interface PlacePickerOptions {
  chosen: Place | null;
  /** Where to open the map when nothing is chosen yet. */
  near: Coordinates | null;
  startAtMe: boolean;
  showOnMap: (place: Coordinates) => void;
}

/** Keeps a pin and an address in step while either one is being changed. */
export function usePlacePicker({ chosen, near, startAtMe, showOnMap }: PlacePickerOptions) {
  const [start] = useState<Coordinates>(() => chosen?.coordinates ?? near ?? LAGOS);
  const [address, setAddress] = useState(chosen?.address ?? "");
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const pin = useRef(start);
  /** False until the customer, their address or their location has put the pin somewhere. */
  const isPlaced = useRef(chosen !== null);
  const isTyped = useRef(chosen !== null);
  /** Late answers about an earlier spot are dropped. */
  const lookup = useRef(0);

  const describePin = useCallback(async () => {
    const request = ++lookup.current;
    const found = await placeService.addressAt(pin.current);
    if (request !== lookup.current || isTyped.current) return;
    setAddress(found);
  }, []);

  const place = useCallback(
    (spot: Coordinates) => {
      pin.current = spot;
      isPlaced.current = true;
      showOnMap(spot);
    },
    [showOnMap],
  );

  const goToMe = useCallback(
    async (isAsked: boolean) => {
      const request = ++lookup.current;
      setIsBusy(true);
      const me = await placeService.whereAmI({ ask: true });
      setIsBusy(false);
      // They moved the map or typed something while the phone was looking.
      if (request !== lookup.current) return;
      if (!me || !isInNigeria(me)) {
        if (isAsked) {
          setError(
            me
              ? "Movana only delivers inside Nigeria. Move the map to the right place."
              : "We couldn't get your location. Check that location is on for this app, or move the map.",
          );
        }
        return;
      }
      setError(null);
      isTyped.current = false;
      place(me);
      describePin();
    },
    [place, describePin],
  );

  useEffect(() => {
    if (startAtMe) goToMe(false);
    // Only when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moved = (spot: Coordinates) => {
    const distance = metresBetween(spot, pin.current);
    if (distance < SAME_SPOT_M) return;
    pin.current = spot;
    isPlaced.current = true;
    setError(null);
    setHint(null);
    if (distance > SAME_ADDRESS_M) isTyped.current = false;
    describePin();
  };

  const type = (text: string) => {
    lookup.current += 1;
    isTyped.current = true;
    setAddress(text);
    setError(null);
    setHint(null);
  };

  /** Puts the pin on the typed address. */
  const find = async (): Promise<boolean> => {
    if (address.trim().length < 5) {
      setError("Enter the street and area, such as 12 Allen Avenue, Ikeja.");
      return false;
    }
    const request = ++lookup.current;
    setIsBusy(true);
    setError(null);
    const spot = await placeService.find(address.trim());
    setIsBusy(false);
    if (request !== lookup.current) return false;
    if (!spot) {
      setError("We couldn't find that address. Move the map until the pin is on it.");
      return false;
    }
    place(spot);
    return true;
  };

  /** The finished place, or null when something still has to be done first. */
  const finish = async (): Promise<Place | null> => {
    const text = address.trim();
    if (!isPlaced.current) {
      // Show where the typed address ended up before accepting it.
      if (await find()) setHint("Check that the pin is in the right place, then tap again.");
      return null;
    }
    if (text.length < 5) {
      setError("Enter the street and area, so the rider can find it.");
      return null;
    }
    if (!isInNigeria(pin.current)) {
      setError("Movana only delivers inside Nigeria.");
      return null;
    }
    return { address: text, coordinates: pin.current };
  };

  return { start, address, error, hint, isBusy, type, find, moved, finish, goToMe };
}
