# Movana

The customer app for Movana: request a rider, see the price first, pay on Paystack, follow the parcel on a map, and share the code that completes the delivery.

Riders use [movana-rider](https://github.com/BusandCode/movana-rider).

It needs the [movana-backend](https://github.com/BusandCode/movana-backend) server.

## Stack

Expo SDK 58, Expo Router, TypeScript, Zustand, Axios, Socket.IO, react-native-maps and Nunito.

## Getting started

```bash
npm install
cp .env.example .env
npx expo start
```

To run it next to the rider app, give it another port: `npx expo start --port 8082`.

In development the app finds the server on port 4000 of the computer running Expo. Set `EXPO_PUBLIC_API_URL` to use another one.

Alerts don't work in Expo Go. Use a development build:

```bash
eas build --profile development --platform android
```

## Before a release build

- `eas init`: gives this app its own Expo project. Alerts need it.
- `EXPO_PUBLIC_API_URL`: the server's `https://` address.
- `GOOGLE_MAPS_API_KEY`: without it the map screen can't open on Android.
- Firebase (FCM) credentials in EAS, for alerts on Android.

`.env.example` lists every setting. Set them as environment variables in EAS, because `.env` isn't uploaded.

## Structure

- `app/`: screens. `app/_layout.tsx` decides which ones a signed-in customer can open.
- `src/api/`: the server client. `client.ts` adds the sign-in and renews it, `errors.ts` turns failures into messages that are safe to show.
- `src/services/`: sign-in tokens, places, alerts and live updates, each behind a small interface.
- `src/features/`: what screens do with them. `session/CustomerSession.tsx` runs while a customer is signed in.
- `src/store/requestStore.ts`: the request being filled in.

Prices are worked out by the server. The app only shows them. It also never decides that something is paid: `usePayment.ts` opens Paystack's page and keeps asking the server.
