"use client";
import { useRouter } from "next/navigation";
import { UseCaseForm } from "@/components/UseCaseForm";
import { useEffect, useState } from "react";
import { getCookie, setCookie, removeCookie } from "@/utils/cookieUtils";

export default function UseCasesPage() {
  const router = useRouter();
  const [loginToken, setLoginToken] = useState<string>(
    getCookie("inputToken") || ""
  );

  useEffect(() => {
    // Check for token on component mount
    const token = getCookie("inputToken");
    if (!token) {
      router.push("/");
    } else {
      setLoginToken(token);
    }
  }, [router]);

  const handleUseCaseCreated = (useCaseName: string, useCaseId: number) => {
    setCookie("ongoingUseCase", useCaseName);
    setCookie("ongoingUseCaseId", useCaseId.toString());
    router.push("/chat");
  };

  const handleBack = () => {
    removeCookie("ongoingUseCase");
    removeCookie("ongoingUseCaseId");
    removeCookie("inputToken");
    removeCookie("privacyConsent");
    router.push("/");
  };

  const createUseCaseFromButton = (useCaseName: string, useCaseId: number) => {
    setCookie("ongoingUseCase", useCaseName);
    setCookie("ongoingUseCaseId", useCaseId.toString());
    router.push("/chat");
  };

  return (
    <UseCaseForm
      loginToken={loginToken}
      onUseCaseCreated={handleUseCaseCreated}
      createUseCaseFromButton={createUseCaseFromButton}
      onBack={handleBack}
    />
  );
}
