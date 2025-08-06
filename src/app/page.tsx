"use client";
import React, { useState, useCallback, useEffect } from "react";
import { setCookie, getCookie } from "../utils/cookieUtils";
import hugo from "../assets/hugo.png";

import Image from "next/image";
import { Ellipsis } from "lucide-react";
import { Button } from "../components/ui/button";
import { useRouter } from "next/navigation";

export default function Page() {
  console.log("backend: ", process.env.NEXT_PUBLIC_BACKEND_URL);
  const router = useRouter();
  const [cookieState, setCookieState] = useState<{
    showConsent: boolean;
    accepted: boolean;
  }>({
    showConsent: false,
    accepted: true,
  });

  useEffect(() => {
    setCookieState({
      showConsent: getCookie("cookieConsent") !== "true",
      accepted: getCookie("cookieConsent") === "true",
    });
  }, []);

  const [showWarning, setShowWarning] = useState(false);
  const [hasAttemptedAccept, setHasAttemptedAccept] = useState(false);

  const handleAcceptCookies = useCallback(() => {
    setCookie("cookieConsent", "true");
    const cookieWasSet = getCookie("cookieConsent") === "true";

    if (cookieWasSet) {
      setCookieState({
        showConsent: false,
        accepted: true,
      });
    } else {
      setHasAttemptedAccept(true);
    }
  }, []);

  const handleDeclineCookies = () => {
    setShowWarning(true);
  };

  return (
    <>
      <div className="flex flex-col items-center max-w-md mx-auto text-center h-screen space-y-6 bg-[#E8FBFF] relative ">
        {/* Main Content */}
        <div className="bg-[#E8FBFF] h-1/3  mt-16 p-4">
          <Image
            src={hugo}
            alt="hugo logo"
            className="h-48 w-48 sm:size-full"
          />
        </div>
        <div className="flex flex-col space-y-2 h-2/3 sm:h-2/2 bg-white p-4 pt-16 justify-between items-center pb-12">
          <div className="text-2xl font-bold text-primary">
            Hei - jeg heter Hugo
          </div>
          <div className="text-pretty">
            Hei jeg er AI-assistenten Hugo! Logg på for å snakke med meg.
          </div>
          <Ellipsis className="w-10 h-6 text-secondary" />
          <div className="flex flex-col items-center space-y-4 w-full">
            <Button
              onClick={() => router.push("/login")}
              className="rounded-xl w-full"
              disabled={!cookieState.accepted}
            >
              Logg inn som registrert bruker
            </Button>
            <Button
              onClick={() => router.push("/guest-login")}
              className="rounded-xl w-full"
              disabled={!cookieState.accepted}
              variant="outline"
            >
              Logg inn som midlertidig bruker
            </Button>
          </div>
        </div>
      </div>

      {cookieState.showConsent && (
        <div className="fixed  inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-xs">
            <h2 className="text-xl font-bold mb-4">
              {showWarning ? "Viktig melding" : "Informasjonskapsler (Cookies)"}
            </h2>
            <div className="text-sm mb-6 space-y-2">
              {showWarning ? (
                <p className="text-red-600 text-left text-pretty">
                  Denne nettsiden krever informasjonskapsler for å fungere. Uten
                  disse essensielle informasjonskapslene vil ikke nettsiden
                  fungere som den skal. Du må godta informasjonskapsler for å
                  fortsette.
                </p>
              ) : hasAttemptedAccept ? (
                <p className="text-red-600 text-left text-pretty">
                  Det ser ut til at informasjonskapsler er deaktivert i
                  nettleseren din. Vennligst aktiver informasjonskapsler i
                  nettleserinnstillingene dine for å kunne bruke denne
                  nettsiden.
                </p>
              ) : (
                <ul className="list-disc pl-4">
                  <li>
                    For å gi deg den beste opplevelsen på nettsiden vår bruker
                    vi informasjonskapsler (cookies).
                  </li>
                  <li>
                    Disse er nødvendige for at nettsiden skal fungere optimalt
                    og for å kunne tilby deg våre tjenester.
                  </li>
                  <li>
                    Du må godta bruken av cookies for å kunne bruke nettsiden.
                  </li>
                </ul>
              )}
            </div>
            <div className="flex justify-end gap-4">
              {!showWarning && !hasAttemptedAccept && (
                <Button
                  variant="outline"
                  onClick={handleDeclineCookies}
                  className="bg-gray-100"
                >
                  Avslå
                </Button>
              )}
              <Button onClick={handleAcceptCookies}>
                {showWarning
                  ? "Godta nødvendige cookies"
                  : hasAttemptedAccept
                  ? "Prøv igjen"
                  : "Godta cookies"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
