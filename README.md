# Movana

The Movana app, for customers and riders. Customers request a delivery, pay on Paystack and follow the parcel on a map. Riders go online, take deliveries, complete them with the customer's code and a photo, and withdraw what they earn.

People choose a side when they sign up. After that the app opens the side their account belongs to. The server decides which one that is, and what each account may do.

It needs the [movana-backend](https://github.com/BusandCode/movana-backend) server. The Movana team approves riders on [movana-admin](https://github.com/BusandCode/movana-admin).

## Stack

Expo SDK 58, Expo Router, TypeScript, Zustand, Axios, Socket.IO, react-native-maps and Nunito.

## Getting started

```bash
npm install
cp .env.example .env
npx expo start
```

In development the app finds the server on port 4000 of the computer running Expo. Set `EXPO_PUBLIC_API_URL` to use another one.

To try both sides at once, use two phones, or sign out and in on one.

Alerts, and location with the app in the background, don't work in Expo Go. Use a development build:

```bash
eas build --profile development --platform android
```

## Before a release build

- `eas init`: gives this app its own Expo project. Alerts need it.
- `EXPO_PUBLIC_API_URL`: the server's `https://` address.
- `GOOGLE_MAPS_API_KEY`: without it the map screen can't open on Android. Restrict it to `com.movana.app`.
- Firebase (FCM) credentials in EAS, for alerts on Android.

`.env.example` lists every setting. Set them as environment variables in EAS, because `.env` isn't uploaded.

## A link for testers

```bash
eas build --profile preview --platform android
```

It ends with a link that installs the app on an Android phone. The profile reads the variables of EAS's `preview` environment.

## Structure

| Folder | What is in it |
| --- | --- |
| `app/(auth)/` | Choosing a side, signing up, signing in |
| `app/customer/`, `src/customer/` | Only for customers |
| `app/rider/`, `src/rider/` | Only for riders |
| the rest of `app/` and `src/` | Shared by both |

- `app/_layout.tsx` decides which screens each account can open.
- `src/store/authStore.ts` holds who is signed in: a customer or a rider, never both.
- `src/api/`: the server client. `client.ts` adds the sign-in and renews it, `errors.ts` turns failures into messages that are safe to show.
- `customer/features/session/` and `rider/features/session/` run while that side is signed in.

Customer code doesn't import from `rider/`, or the other way round. What both need goes in the shared folders.

## How it works

- **Sign-in:** a short-lived token and a longer one to renew it, both in the phone's secure storage. Losing signal never signs anyone out.
- **Prices and payment:** worked out and confirmed by the server. `usePayment.ts` opens Paystack's page and keeps asking the server whether it is paid.
- **Location:** a rider's is shared only while they have an active delivery. Points wait on the phone when there is no signal. Signing out stops it and drops what is waiting.
- **Going online:** only after an admin has approved the documents the rider's vehicle needs.
- **Withdrawing:** each withdrawal carries its own key, so tapping twice or losing signal can't send it twice.
