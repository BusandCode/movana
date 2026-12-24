import { io, type Socket } from "socket.io-client";
import { config } from "@/constants/config";
import type { DeliveryStatusType } from "@/constants/deliveryStatus";
import { sessionService } from "@/services/session.service";
import type { Coordinates } from "@/types/delivery";

export interface LiveEvents {
  /** Connected and signed in. Also sent after a reconnect, when updates may have been missed. */
  ready: () => void;
  "delivery:update": (update: { id: string; status: DeliveryStatusType }) => void;
  /** The rider has moved. */
  "delivery:location": (moved: { deliveryId: string; coordinates: Coordinates }) => void;
  "notification:new": () => void;
}

const RETRY_MS = 5000;

/** Opens the live connection. The returned function closes it. */
export function connectLiveUpdates(handlers: LiveEvents): () => void {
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
  socket.on("delivery:location", handlers["delivery:location"]);
  socket.on("notification:new", handlers["notification:new"]);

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
