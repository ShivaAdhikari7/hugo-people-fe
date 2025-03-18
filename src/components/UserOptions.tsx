"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { ChevronLeft } from "lucide-react";

export const UserOptions = ({
  ongoingUseCase,
  onChatWithHugo,
  onRestart,
  onClearBoard,
  onBack,
}:{
  ongoingUseCase: string;
  onChatWithHugo: ()=>void;
  onRestart: ()=>void;
  onClearBoard: ()=>void;
  onBack: ()=>void;
}) => {
  const [loginToken, setLoginToken] = useState<string>("");
  const [ongoingCaseName, setOngoingCaseName] = useState<string>("");

  async function chatWithHugo() {
    onChatWithHugo();
  }

  useEffect(() => {
    const checkLocalStorage = () => {
      const local_token = localStorage.getItem("inputToken");
      const ongoing_case_name = localStorage.getItem("ongoingUseCase");

      local_token && setLoginToken(local_token);
      ongoing_case_name && setOngoingCaseName(ongoing_case_name);
    };

    if (typeof window !== "undefined") {
      setTimeout(() => {
        checkLocalStorage();
      }, 100);
    }
  }, []);

  return (
    <div className="flex flex-col items-center max-w-md mx-auto text-center h-screen space-y-6 bg-white p-4">
      <div className="flex items-center justify-start w-full">
        <Button variant="ghost" onClick={onBack}>
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
      </div>
      <div className="space-y-2 w-full">
        <div className="text-xl font-bold text-left text-secondary">
          La oss komme i gang!
        </div>
        <div className="text-muted-foreground text-sm text-left font-light">
          Chat med Hugo, lag en forretningsmodell eller se bedriftsleksikonet
        </div>
      </div>
      <div className="space-y-2 w-full">
        <div className="text-muted-foreground text-sm text-left font-light">
          Når jeg har fått nok informasjon om bedriften din i chatten, kan vi
          prøve oss på en forretningsmodell. Du kan også skrive ut en oversikt
          over bedriftsleksikonet.
        </div>
        <Button onClick={chatWithHugo} className="w-full rounded-xl">
          Chat med Hugo
        </Button>
      </div>
      {/* <div className="text-muted-foreground text-sm text-left font-light">
        Once you have provided me with
}) => {
  const [loginToken, setLoginToken] = useState(false);
  const [ongoingCaseName, setOngoingCaseName] = useState(false);

  async function chatWithHugo() {
    onChatWithHugo();
  }

  useEffect(() => {
    const checkLocalStorage = () => {
      const local_token = localStorage.getItem("inputToken");
      const ongoing_case_name = localStorage.getItem("ongoingUseCase");

      local_token && setLoginToken(local_token);
      ongoing_case_name && setOngoingCaseName(ongoing_case_name);
    };

    if (typeof window !== "undefined") {
      setTimeout(() => {
        checkLocalStorage();
      }, 100);
    }
  }, []);

  return (
    <div className="flex flex-col items-center max-w-md mx-auto text-center h-screen space-y-6 bg-white p-4">
      <div className="flex items-center justify-start w-full">
        <Button variant="ghost" onClick={onBack}>
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
      </div>
      <div className="space-y-2 w-full">
        <div className="text-xl font-bold text-left text-secondary">
          La oss komme i gang!
        </div>
        <div className="text-muted-foreground text-sm text-left font-light">
          Chat med Hugo, lag en forretningsmodell eller se bedriftsleksikonet
        </div>
      </div>
      <div className="space-y-2 w-full">
        <div className="text-muted-foreground text-sm text-left font-light">
          Når jeg har fått nok informasjon om bedriften din i chatten, kan vi
          prøve oss på en forretningsmodell. Du kan også skrive ut en oversikt
          over bedriftsleksikonet.
        </div>
        <Button onClick={chatWithHugo} className="w-full rounded-xl">
          Chat med Hugo
        </Button>
      </div>
      {/* <div className="text-muted-foreground text-sm text-left font-light">
        Once you have provided me with enough input you can click this button to
        generate a Business Model Canvas.
      </div> */}
      {/* <GenerateBusinessModelButton
        loginToken={loginToken}
        ongoingCaseName={ongoingCaseName}
      />

      <GenerateCompanyInfoButton
        loginToken={loginToken}
        ongoingCaseName={ongoingCaseName}
      />

      <Button
        variant="outline"
        className="w-full rounded-xl"
        onClick={onClearBoard}
      >
        Reset Board
      </Button>
      <Button
        variant="outline"
        className="w-full rounded-xl text-[#B61212]"
        onClick={onRestart}
      >
        Reset & Logout
      </Button> */}
    </div>
  );
};
