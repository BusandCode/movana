import { Redirect } from "expo-router";
import { useAuthStore } from "@/store/authStore";

/** Where the app starts. Shows nothing: sends everyone to their own side. */
export default function Index() {
  const { customer, rider } = useAuthStore();
  if (rider) return <Redirect href="/rider" />;
  if (customer) return <Redirect href="/customer" />;
  return <Redirect href="/(auth)/welcome" />;
}
