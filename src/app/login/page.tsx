"use client";

import { LoginForm } from "@/components/Login";
import { useRouter } from "next/navigation";
import { removeCookie } from "@/utils/cookieUtils";

export default function Login() {
  const router = useRouter();

  const handleBack = () => {
    removeCookie("access_token");
    removeCookie("refresh_token");
    removeCookie("ongoingUseCase");
    removeCookie("ongoingUseCaseId");
    router.push("/"); // Navigate back to landing page
  };

  return <LoginForm onBack={handleBack} />;
}
