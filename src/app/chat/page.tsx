"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import ChatInput from "@/components/ui/chat-input";
import hugo from "@/assets/hugo.png";
import userAvatar from "@/assets/user-avatar.png";
import { getCookie, removeCookie, setCookie } from "@/utils/cookieUtils";
import { motion, AnimatePresence } from "framer-motion";
import { CategorySidebar } from "./category-sidebar";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import axiosInstance from "@/utils/axios";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CanvasComponent from "./canvas-component";
import CompanyReport from "../company-report/page";
interface Message {
  type: "hugo" | "user";
  content: { text: string; question?: string } | string;
  isThresholdReachedMessage?: boolean;
}
export default function Chat() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    // {
    //   type: "hugo",
    //   content: {
    //     text: "Hei, jeg er Hugo, din AI-assistent! Først skal vi samle inn viktig informasjon om bedriften din, så jeg kan hjelpe deg med å bygge en sterk forretningsmodell. La oss komme i gang - skriv “Hei” og trykk Enter.",
    //   },
    // },
  ]);
  const [question, setQuestion] = useState<string[]>([]);
  const [loginToken, setLoginToken] = useState<string>("");
  const [ongoingCaseName, setOngoingCaseName] = useState<string>("");
  const [ongoingCaseId, setOngoingCaseId] = useState<number>(0);
  const [showPrivacyWarning, setShowPrivacyWarning] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [userSelectedCategory, setUserSelectedCategory] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const initChat = useRef(false);
  const lastQuestionIdRef = useRef<number | null>(null);
  const lastSentRequestRef = useRef<{
    message: string | null;
    recentQuestion: string | null;
  } | null>(null);
  const [showRetry, setShowRetry] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState("hugo-chat");
  const isInitialMount = useRef(true);
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<
    string | null
  >(null);
  const [categoryToGroup, setCategoryToGroup] = useState<Map<string, string>>(
    new Map()
  );
  const [thresholdCrossed, setThresholdCrossed] = useState<boolean>(false);

  const placeholderRef = useRef<HTMLDivElement | null>(null);

  const url = process.env.NEXT_PUBLIC_BACKEND_URL;

  interface Payload {
    case_name: string;
    case_id: number;
    question?: string;
    user_input?: string;
    text?: string;
    message?: string;
    recentQuestion?: string;
    category: string;
    isContextSwitch?: boolean;
    switch_category_context?: boolean;
    question_id?: number | null;
  }
  type MutationResponse =
    | {
      data: {
        question: string;
        text: string;
        category: string;
        type: string;
        question_id: number;
      };
      success: string;
    }
    | {
      error: string;
    };
  // add types
  const startTalkingMutation = useMutation({
    mutationFn: async ({
      message,
      recentQuestion,
      category,
      isContextSwitch = false,
      question_id,
    }: {
      message?: string;
      recentQuestion?: string;
      category: string;
      isContextSwitch?: boolean;
      question_id?: number | null;
    }) => {
      let payload: Payload;

      if (isContextSwitch) {
        // Payload for category switch
        payload = {
          case_name: ongoingCaseName!,
          case_id: ongoingCaseId,
          switch_category_context: true,
          category: category,
        };
      } else {
        // Normal message payload
        payload = {
          case_name: ongoingCaseName,
          case_id: ongoingCaseId,
          question: recentQuestion,
          user_input: message,
          category: category,
          question_id,
        };

        if (userSelectedCategory) {
          payload.switch_category_context = true;
          payload.category = category;
        }
      }
      if (!loginToken) {
        toast.error("Du må logge inn for å starte en ny case");
        return;
      }
      const response = await axiosInstance.post(`/api/start_talking/`, payload);

      if (response.status !== 200) {
        toast.error("Feil ved sending av melding");
        return;
      }
      const res: MutationResponse = response.data as MutationResponse;
      return res;
    },
  });

  const handleBack = () => {
    removeCookie("ongoingUseCase");
    removeCookie("ongoingUseCaseId");
    router.push("/use-cases");
  };

  const handleAcceptPrivacy = () => {
    setPrivacyAccepted(true);
    setShowPrivacyWarning(false);
    setCookie("privacyConsent", "true");
  };

  useEffect(() => {
    const checkCookies = () => {
      const token = getCookie("access_token");
      const caseName = getCookie("ongoingUseCase");
      const caseId = getCookie("ongoingUseCaseId");
      setLoginToken(token || "");
      setOngoingCaseName(caseName || "");
      setOngoingCaseId(caseId ? parseInt(caseId) : 0);
    };

    checkCookies();
  }, []);

  useEffect(() => {
    if (placeholderRef.current) {
      placeholderRef.current.scrollTop = placeholderRef.current.scrollHeight;
    }
  }, [messages, startTalkingMutation.isPending, currentTab]);

  useEffect(() => {
    const privacyConsent = getCookie("privacyConsent");
    setPrivacyAccepted(privacyConsent === "true");
    setShowPrivacyWarning(privacyConsent !== "true");
  }, []);

  const handleCategoryChange = async (category: string) => {
    if (chatStarted && category !== selectedCategory) {
      setSelectedCategory(category);
      setUserSelectedCategory(true);

      try {
        const response = await startTalkingMutation.mutateAsync({
          category,
          isContextSwitch: true,
        });
        if (!response) {
          throw new Error("Feil ved sending av melding");
        }
        if ("error" in response) {
          throw new Error(response.error);
        }
        const data = response.data;
        const newQuestion = data.question;
        const text = data.text;

        setQuestion([...question, newQuestion]);
        setMessages((prevMessages) => [
          ...prevMessages,
          { type: "hugo", content: { text, question: newQuestion }, isThresholdReachedMessage: data.type === "threshold_limit_reached_message" },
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

  const getMessageResponse = useCallback(
    async (message: string, recentQuestion?: string | null) => {
      try {
        setShowRetry(false);
        const response = await startTalkingMutation.mutateAsync({
          message,
          recentQuestion: recentQuestion || undefined,
          category: selectedCategory,
          question_id: lastQuestionIdRef?.current,
        });
        if (!response) {
          throw new Error("Feil ved sending av melding");
        }
        if ("error" in response) {
          throw new Error(response.error);
        }
        const data = response.data;
        const newQuestion = data.question;
        const text = data.text;
        const category = data.category;
        lastQuestionIdRef.current = data.question_id;

        setQuestion([...question, newQuestion]);
        setSelectedCategory(category);
        setUserSelectedCategory(false);
        setMessages((prevMessages) => [
          ...prevMessages,
          { type: "hugo", content: { text, question: newQuestion }, isThresholdReachedMessage: data.type === "threshold_limit_reached_message" },
        ]);
      } catch (error) {
        console.error(error);
        setShowRetry(true);
      }
    },
    [
      setQuestion,
      setSelectedCategory,
      question,
      startTalkingMutation,
      selectedCategory,
    ]
  );

  const handleSendMessage = async (message: string) => {
    if (!privacyAccepted) return;
    setMessages([...messages, { type: "user", content: message }]);
    setChatStarted(true);
    const recentQuestion =
      question.length > 0 ? question[question.length - 1] : null;
    lastSentRequestRef.current = { message, recentQuestion };
    getMessageResponse(message, recentQuestion);
  };

  useEffect(() => {
    if (!loginToken) return;
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get(
          `/api/conversation_state?case_id=${ongoingCaseId}`
        );
        if (response.status === 200) {
          await getMessageResponse("hei");
          initChat.current = true;
        }
      } catch (error) {
        console.error(error);
      }
    };
    if (!initChat.current && selectedCategory) {
      fetchData();
    }
  }, [loginToken, url, ongoingCaseName, ongoingCaseId, selectedCategory]);

  return (
    <div className="h-screen lg:max-w-[79%] mx-auto">
      <Tabs
        defaultValue="hugo-chat"
        className="flex"
        onValueChange={(tab) => setCurrentTab(tab)}
      >
        <TabsList className="w-full h-10 mt-2">
          <div className="flex items-center justify-between w-36">
            <Button variant="ghost" onClick={handleBack}>
              <ChevronLeft className="h-6 w-6" />
              Tilbake
            </Button>
          </div>
          <TabsTrigger
            value="hugo-chat"
            className="data-[state=active]:bg-primary data-[state=active]:!text-white cursor-pointer font-semibold"
          >
            Hugo Chat
          </TabsTrigger>
          <TabsTrigger
            value="business-report"
            disabled={!thresholdCrossed}
            className="data-[state=active]:bg-primary data-[state=active]:!text-white cursor-pointer font-semibold"
          >
            Evalueringsrapport
          </TabsTrigger>
          <TabsTrigger
            value="canvas"
            disabled={!thresholdCrossed}
            className="data-[state=active]:bg-primary data-[state=active]:!text-white cursor-pointer font-semibold"
          >
            Canvas
          </TabsTrigger>
        </TabsList>
        <TabsContent value="hugo-chat">
          <div className="flex">
            <CategorySidebar
              setSelectedCategory={handleCategoryChange}
              selectedCategory={selectedCategory}
              isDisabled={startTalkingMutation.isPending}
              chatStarted={chatStarted}
              token={loginToken}
              caseId={ongoingCaseId}
              caseName={ongoingCaseName}
              isInitialMount={isInitialMount}
              selectedCategoryGroup={selectedCategoryGroup}
              setSelectedCategoryGroup={setSelectedCategoryGroup}
              categoryToGroup={categoryToGroup}
              setCategoryToGroup={setCategoryToGroup}
              setThresholdCrossed={setThresholdCrossed}
            />
            {/* max-w-[20rem] sm:max-w-fit min-w-[16rem] sm:min-w-[28rem] mx-auto */}
            <div className="flex flex-1 flex-col items-center  text-center h-[93vh] space-y-6 bg-white p-4">
              <div className="space-y-2 w-full">
                <div className="text-xl font-bold text-left text-secondary flex justify-between items-end">
                  <span className="text-xl text-primary">
                    {ongoingCaseName}
                  </span>
                </div>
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
                      className={`flex flex-col ${message.type === "user" ? "items-end" : "items-start"
                        } mb-4`}
                    >
                      <div
                        className={`flex items-start ${message.type === "user"
                          ? "flex-row-reverse"
                          : "flex-row"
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
                          {message?.isThresholdReachedMessage &&
                            <div className="mx-2 p-3 max-w-full rounded-lg text-left bg-[#E8FBFF] border border-primary mb-2">
                              Bra jobba!<br />
                              Du har lagt inn nok informasjon til å se din evalueringsrapport og Business Model Canvas</div>
                          }
                          <div
                            className={`mx-2 p-3 max-w-full rounded-lg ${message.type === "user"
                              ? "bg-primary text-white"
                              : "bg-[#F2F0EB]"
                              }`}
                          >
                            <div
                              className={`${message.type === "user"
                                ? "text-right"
                                : "text-left"
                                } break-words`}
                            >
                              {message.type === "user" ? (
                                <span> {message.content as string} </span>
                              ) : (
                                <div>
                                  {
                                    (
                                      message.content as {
                                        text: string;
                                        question?: string;
                                      }
                                    ).text
                                  }
                                  {(message.content as {
                                    text: string;
                                    question?: string;
                                  }) && (
                                      <>
                                        <br />
                                        <br />
                                        <span className="font-bold">
                                          {
                                            (
                                              message.content as {
                                                text: string;
                                                question?: string;
                                              }
                                            ).question
                                          }
                                        </span>
                                      </>
                                    )}
                                </div>
                              )}
                            </div>
                          </div>
                          <div
                            className={`flex mt-2 space-x-2 ${message.type === "user"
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
                  {(startTalkingMutation.isPending ||
                    messages.length === 0) && (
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
              {showRetry && (
                <div className=" absolute bottom-28 flex gap-4 items-center bg-red-50 text-red-500 px-6 py-4 border-1 border-red-500 rounded-lg">
                  Oj, der datt jeg ut litt..{" "}
                  <Button
                    className="gap-2 text-black "
                    variant="outline"
                    onClick={() =>
                      getMessageResponse(
                        lastSentRequestRef.current?.message || "",
                        lastSentRequestRef.current?.recentQuestion
                      )
                    }
                  >
                    <RotateCcw className="w-5 h-5" /> Prøv på nytt
                  </Button>
                </div>
              )}
              <div className="mt-auto mb-4 w-full">
                <ChatInput
                  onSendMessage={handleSendMessage}
                  disabled={!privacyAccepted || startTalkingMutation?.isPending}
                />
              </div>
            </div>

            {showPrivacyWarning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 flex items-center justify-center bg-black z-50 bg-opacity-50"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="bg-white p-6 rounded-lg shadow-lg max-w-xs"
                >
                  <h2 className="text-xl font-bold mb-4">
                    Viktig om personvern
                  </h2>
                  <p className="text-sm mb-6">
                    Dataene dine er trygge hos oss og blir ikke delt med andre.
                    Vi lagrer all informasjon i bedriftsleksikonet, og for å
                    oppfylle personvernkrav ber vi om at du unngår å dele
                    sensitive opplysninger som personnummer eller andre
                    personlige data.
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
        </TabsContent>
        <TabsContent value="business-report">
          <div className="">
            <CompanyReport />
          </div>
        </TabsContent>
        <TabsContent value="canvas">
          <CanvasComponent caseId={ongoingCaseId} caseName={ongoingCaseName} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
