"use client";
import { useRouter } from "next/navigation";
import { UseCaseForm } from "@/components/UseCaseForm";
import { useEffect, useState } from "react";
import { getCookie, setCookie, removeCookie } from "@/utils/cookieUtils";

export default function UseCasesPage() {
  const router = useRouter();
  const [loginToken, setLoginToken] = useState<string>("");

  useEffect(() => {
    // Check for token on component mount
    const token = getCookie("access_token");
    if (!token) {
      router.push("/");
    } else {
      setLoginToken(token);
    }
  }, [router]);

  const setUseCase = (useCaseName: string, useCaseId: number) => {
    console.log("Setting use case:", useCaseName, useCaseId);
    setCookie("ongoingUseCase", useCaseName);
    setCookie("ongoingUseCaseId", useCaseId.toString());
    router.push("/chat");
  };

  const handleBack = () => {
    removeCookie("ongoingUseCase");
    removeCookie("ongoingUseCaseId");
    removeCookie("access_token");
    removeCookie("refresh_token");
    removeCookie("privacyConsent");
    removeCookie("user_email");
    router.push("/");
  };

  return (
    <UseCaseForm
      loginToken={loginToken}
      setUseCase={setUseCase}
      onBack={handleBack}
    />
  );
}
