"use client";

import { LoginForm } from "@/components/Login";
import { useRouter } from "next/navigation";
import { removeCookie } from "@/utils/cookieUtils";

export default function Login() {
  const router = useRouter();

  const handleLoginSuccess = () => {
    console.log("Login successful");
    router.push("/use-cases");
  };

  const handleBack = () => {
    removeCookie("access_token");
    removeCookie("refresh_token");
    router.push("/"); // Navigate back to landing page
  };

  return <LoginForm onLoginSuccess={handleLoginSuccess} onBack={handleBack} />;
}
