import { createFileRoute } from "@tanstack/react-router";

import { AuthScreen } from "@/components/AuthScreen";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Register - Mangoe" }] }),
  component: Register,
});

function Register() {
  return <AuthScreen mode="register" />;
}
