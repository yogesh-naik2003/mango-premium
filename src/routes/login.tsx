import { createFileRoute } from "@tanstack/react-router";

import { AuthScreen } from "@/components/AuthScreen";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login - Mangoe" }] }),
  component: Login,
});

function Login() {
  return <AuthScreen mode="login" />;
}
