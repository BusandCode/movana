import { io, type Socket } from "socket.io-client";
import { config } from "@/constants/config";
import type { DeliveryStatusType } from "@/constants/deliveryStatus";
import { sessionService } from "@/services/session.service";
import type { DeliveryRequestOffer } from "@/rider/api/types/delivery.types";
import type { Coordinates } from "@/types/delivery";

export interface LiveEvents {
  /** Connected and signed in. Also sent after a reconnect, when updates may have been missed. */
  ready: () => void;
  /** Riders only: a delivery they could take. */
  "delivery:offer": (offer: DeliveryRequestOffer) => void;
  "delivery:update": (update: { id: string; status: DeliveryStatusType }) => void;
  /** Customers only: their rider has moved. */
  "delivery:location": (moved: { deliveryId: string; coordinates: Coordinates }) => void;
  "notification:new": () => void;
}

const RETRY_MS = 5000;

type Handlers = Pick<LiveEvents, "ready" | "delivery:update" | "notification:new"> & Partial<LiveEvents>;

/** Opens the live connection. The returned function closes it. */
export function connectLiveUpdates(handlers: Handlers): () => void {
  let retry: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const socket: Socket<LiveEvents> = io(config.apiBaseUrl, {
    transports: ["websocket"],
    forceNew: true,
    reconnectionDelay: 2000,
    auth: (send) => {
      sessionService.getToken().then(
        (token) => send({ token }),
        () => send({}),
      );
    },
  });
  socket.on("ready", handlers.ready);
  socket.on("delivery:update", handlers["delivery:update"]);
  socket.on("notification:new", handlers["notification:new"]);
  if (handlers["delivery:offer"]) socket.on("delivery:offer", handlers["delivery:offer"]);
  if (handlers["delivery:location"]) socket.on("delivery:location", handlers["delivery:location"]);

  // The server hangs up when the token is too old. Dropped connections reconnect by themselves.
  const renewAndConnect = async () => {
    try {
      const token = await sessionService.renew();
      if (token && !closed) socket.connect();
    } catch {
      if (!closed) retry = setTimeout(renewAndConnect, RETRY_MS); // no internet yet
    }
  };
  socket.on("disconnect", (reason) => {
    if (reason === "io server disconnect" && !closed) retry = setTimeout(renewAndConnect, RETRY_MS);
  });

  return () => {
    closed = true;
    clearTimeout(retry);
    socket.disconnect();
  };
}
