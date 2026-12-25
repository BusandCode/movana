export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Somewhere on the map, and how people describe it. */
export interface Place {
  address: string;
  coordinates: Coordinates;
}

/** A pickup or drop-off, with the person to meet there. */
export interface ContactPoint extends Place {
  name: string;
  phone: string;
}
