import { Redirect } from "expo-router";
import { useSession } from "@/lib/session";

export default function Index() {
  const { user } = useSession();
  if (!user) return <Redirect href="/welcome" />;
  if (!user.acceptedTerms) return <Redirect href="/accept-terms" />;
  return <Redirect href="/home" />;
}
