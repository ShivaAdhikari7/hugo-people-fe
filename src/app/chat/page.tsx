"use client";
import React, { useState, useRef, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { ChevronLeft, BriefcaseBusiness, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import ChatInput from "../../components/ui/chat-input";
import Image from "next/image";
import hugo from "../../assets/hugo.png";
import userAvatar from "../../assets/user-avatar.png";
import { getCookie, removeCookie, setCookie } from "../../utils/cookieUtils";
import { motion, AnimatePresence } from "framer-motion";
import { useMiroInitialized } from "../../components/SDKInit";
import { GenerateBusinessModelButton } from "../../components/GenerateBusinessModelButton";
import { GenerateCompanyInfoButton } from "../../components/GenerateCompanyInfoButton";
import { CategorySidebar } from "./category-sidebar";
import { useMutation } from "@tanstack/react-query";

export default function Chat() {
  const router = useRouter();
  const [messages, setMessages] = useState([
    {
      type: "hugo",
      content: {
        text: "Hei, jeg er Hugo, din AI-assistent! Først skal vi samle inn viktig informasjon om bedriften din, så jeg kan hjelpe deg med å bygge en sterk forretningsmodell. La oss komme i gang - skriv “Hei” og trykk Enter.",
      },
    },
  ]);
  const [question, setQuestion] = useState([]);
  const [loginToken, setLoginToken] = useState(false);
  const [ongoingCaseName, setOngoingCaseName] = useState(false);
  const [showPrivacyWarning, setShowPrivacyWarning] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [userSelectedCategory, setUserSelectedCategory] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);

  const placeholderRef = useRef(null);
  const isMiroInitialized = useMiroInitialized();

  const url = process.env.NEXT_PUBLIC_BACKEND_URL;
  const token = getCookie("inputToken");
  const caseName = getCookie("ongoingUseCase");

  const startTalkingMutation = useMutation({
    mutationFn: async ({
      message,
      recentQuestion,
      category,
      isContextSwitch = false,
    }) => {
      let payload;

      if (isContextSwitch) {
        // Payload for category switch
        payload = {
          case_name: caseName,
          switch_category_context: true,
          category: category,
        };
      } else {
        // Normal message payload
        payload = {
          case_name: caseName,
          question: recentQuestion,
          user_input: message,
        };

        if (userSelectedCategory) {
          payload.switch_category_context = true;
          payload.category = category;
        }
      }

      const response = await fetch(`${url}/api/start_talking/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      return response.json();
    },
  });

  const handleBack = () => {
    removeCookie("ongoingUseCase");
    router.push("/use-cases");
  };

  const handleAcceptPrivacy = () => {
    setPrivacyAccepted(true);
    setShowPrivacyWarning(false);
    setCookie("privacyConsent", "true");
  };

  useEffect(() => {
    const checkCookies = () => {
      const token = getCookie("inputToken");
      const caseName = getCookie("ongoingUseCase");

      token && setLoginToken(token);
      caseName && setOngoingCaseName(caseName);
    };

    checkCookies();
  }, []);

  useEffect(() => {
    if (placeholderRef.current) {
      placeholderRef.current.scrollTop = placeholderRef.current.scrollHeight;
    }
  }, [messages, startTalkingMutation.isPending]);

  useEffect(() => {
    const privacyConsent = getCookie("privacyConsent");
    setPrivacyAccepted(privacyConsent === "true");
    setShowPrivacyWarning(privacyConsent !== "true");
  }, []);

  const handleCategoryChange = async (category) => {
    if (chatStarted && category !== selectedCategory) {
      setSelectedCategory(category);
      setUserSelectedCategory(true);

      try {
        const response = await startTalkingMutation.mutateAsync({
          category,
          isContextSwitch: true,
        });

        const data = response.data;
        const newQuestion = data.question;
        const text = data.text;

        setQuestion([...question, newQuestion]);
        setMessages((prevMessages) => [
          ...prevMessages,
          { type: "hugo", content: { text, question: newQuestion } },
        ]);
      } catch (error) {
        console.error(error);
      } finally {
        setUserSelectedCategory(false);
      }
    } else {
      setSelectedCategory(category);
    }
  };

  const handleSendMessage = async (message) => {
    if (!privacyAccepted) return;

    setMessages([...messages, { type: "user", content: message }]);
    setChatStarted(true);

    let recentQuestion =
      question.length > 0 ? question[question.length - 1] : null;

    try {
      const currentCategory = selectedCategory;
      // console.log("Sending with category:", currentCategory);

      const response = await startTalkingMutation.mutateAsync({
        message,
        recentQuestion,
        category: currentCategory,
      });

      const data = response.data;
      const newQuestion = data.question;
      const text = data.text;
      const category = data.category;

      setQuestion([...question, newQuestion]);
      setSelectedCategory(category);
      setUserSelectedCategory(false);
      setMessages((prevMessages) => [
        ...prevMessages,
        { type: "hugo", content: { text, question: newQuestion } },
      ]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="flex h-screen max-w-fit mx-auto">
      <CategorySidebar
        selectedCategory={selectedCategory}
        setSelectedCategory={handleCategoryChange}
        isDisabled={startTalkingMutation.isPending}
        chatStarted={chatStarted}
      />
      <div className="flex flex-col items-center max-w-[20rem] sm:max-w-fit min-w-[16rem] sm:min-w-[28rem] mx-auto text-center h-screen space-y-6 bg-white p-4">
        <div className="flex items-center justify-between w-full">
          <Button variant="ghost" onClick={handleBack}>
            <ChevronLeft className="h-6 w-6" />
            Tilbake
          </Button>
          <div className="flex gap-2">
            {isMiroInitialized ? (
              <>
                <GenerateBusinessModelButton
                  loginToken={loginToken}
                  ongoingCaseName={ongoingCaseName}
                  buttonSize="small"
                />
                <GenerateCompanyInfoButton
                  loginToken={loginToken}
                  ongoingCaseName={ongoingCaseName}
                  buttonSize="small"
                />
              </>
            ) : (
              <Button onClick={() => window.open("/company-report", "_blank")}>
                Lag evaluering
              </Button>
            )}
          </div>
        </div>
        <div className="space-y-2 w-full">
          <div className="text-xl font-bold text-left text-secondary">
            Chat med Hugo
          </div>
          {messages.length === 0 && (
            <div className="text-muted-foreground text-sm text-left font-light">
              Hei, jeg er Hugo, din digitale assistent i Vekstveilederen! Først
              skal vi samle inn viktig informasjon om bedriften din, så jeg kan
              hjelpe deg med å bygge en sterk forretningsmodell. La oss starte –
              jeg er her for å guide deg gjennom hele prosessen
            </div>
          )}
        </div>
        <div
          ref={placeholderRef}
          className="flex-1 w-full overflow-y-auto overflow-x-hidden max-w-full"
        >
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex flex-col ${
                  message.type === "user" ? "items-end" : "items-start"
                } mb-4`}
              >
                <div
                  className={`flex items-start ${
                    message.type === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <Image
                    src={message.type === "user" ? userAvatar : hugo}
                    alt={`${message.type} avatar`}
                    width={40}
                    height={40}
                    className="rounded-full flex-shrink-0"
                  />
                  <div className="flex flex-col">
                    <div
                      className={`mx-2 p-3 max-w-full rounded-lg ${
                        message.type === "user"
                          ? "bg-primary text-white"
                          : "bg-[#F2F0EB]"
                      }`}
                    >
                      <div
                        className={`${
                          message.type === "user" ? "text-right" : "text-left"
                        } break-words`}
                      >
                        {message.type === "user" ? (
                          message.content
                        ) : (
                          <>
                            {message.content.text}
                            {message.content.question && (
                              <>
                                <br />
                                <br />
                                <span className="font-bold">
                                  {message.content.question}
                                </span>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    <div
                      className={`flex mt-2 space-x-2 ${
                        message.type === "user"
                          ? "justify-end"
                          : "justify-start"
                      } mx-2`}
                    >
                      {/* <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleCopy(
                          message.type === "user"
                            ? message.content
                            : `${message.content.text}\n${message.content.question}`
                        )
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button> */}
                      {/* <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleExport(
                          message.type === "user"
                            ? message.content
                            : `${message.content.text}\n${message.content.question}`
                        )
                      }
                    >
                      <Share className="h-4 w-4 text-secondary" />
                    </Button> */}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <AnimatePresence>
            {startTalkingMutation.isPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start mb-4"
              >
                <Image
                  src={hugo}
                  alt="hugo avatar"
                  width={40}
                  height={40}
                  className="rounded-full flex-shrink-0"
                />
                <div className="flex flex-col">
                  <div className="mx-2 p-3 max-w-full rounded-lg bg-gray-200">
                    <div className="flex items-center space-x-2">
                      <motion.div
                        className="w-2 h-2 bg-gray-500 rounded-full"
                        animate={{ y: [-3, 0, -3] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-gray-500 rounded-full"
                        animate={{ y: [-3, 0, -3] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: 0.2,
                        }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-gray-500 rounded-full"
                        animate={{ y: [-3, 0, -3] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: 0.4,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-auto mb-4 w-full">
          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={!privacyAccepted}
          />
        </div>
      </div>

      {showPrivacyWarning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-white p-6 rounded-lg shadow-lg max-w-xs"
          >
            <h2 className="text-xl font-bold mb-4">Viktig om personvern</h2>
            <p className="text-sm mb-6">
              Dataene dine er trygge hos oss og blir ikke delt med andre. Vi
              lagrer all informasjon i bedriftsleksikonet, og for å oppfylle
              personvernkrav ber vi om at du unngår å dele sensitive
              opplysninger som personnummer eller andre personlige data.
            </p>
            <div className="flex justify-end gap-4">
              <Button
                variant="outline"
                onClick={() => router.push("/use-cases")}
                className="bg-gray-100"
              >
                Avbryt
              </Button>
              <Button onClick={handleAcceptPrivacy}>Jeg forstår</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
