"use client";
import BusinessCanvas from "./BusinessCanvas";
import BusinessScore from "./BusinessScore";
import hugo from "@/assets/hugo.png";
import Image from "next/image";
import { getCookie } from "@/utils/cookieUtils";
import { useState } from "react";
import {
  // ChevronLeft,
  // DownloadIcon,
  // LoaderCircleIcon,
  Printer,
  RefreshCw,
} from "lucide-react";
import { generateCompanyReport } from "../api/generateCompanyReport";
import LoadingQuotes from "./LoadingQuotes";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { generateBusinessCanvas } from "../api/generateBusinessCanvas";
import { ReportResultType, BusinessCanvasType } from "@/types";
import CircularProgress from "@/components/CircularProgress";
// import {
//   generateCompanyReportDocument,
//   GenerateReportDocumentResponse,
// } from "../api/generateReportDocument";
// import { motion } from "framer-motion";
// import { toast } from "sonner";

// import ScoreCircle from "@/components/ScoreCircle";
// import WaterProgress from "@/components/WaterProgress";
export default function CompanyReport() {
  const [caseId] = useState(getCookie("ongoingUseCaseId") || 0);
  const [caseName] = useState(getCookie("ongoingUseCase") || "");
  const { data, isPending, error, refetch, isRefetching } = useQuery<ReportResultType>({
    queryKey: ["companyReport", caseId],
    queryFn: async () => {
      const data = await generateCompanyReport(Number(caseId));
      if (!data) {
        throw new Error("No Company Report data available");
      }
      return data;
    },
    enabled: !!caseId,
    staleTime: Infinity,
  });

  const {
    data: businessCanvasData,
    isPending: businessCanvasPending,
    error: businessCanvasError,
    refetch: refetchBusinessCanvas
  } = useQuery<BusinessCanvasType>({
    queryKey: ["businessCanvas", caseId],
    queryFn: async () => {
      const data = await generateBusinessCanvas(Number(caseId));
      if (!data) {
        throw new Error("No Business Canvas data available");
      }
      return data;
    },
    enabled: !!caseId,
    staleTime: Infinity,
    // cacheTime: Infinity,
  });

  // const { mutate: generateDocumentMutation, isPending: isDocumentGenerating } =
  //   useMutation<GenerateReportDocumentResponse | null>({
  //     mutationFn: () => generateCompanyReportDocument(Number(caseId)),
  //     onSuccess: (data) => {
  //       const url = data?.data.report_url;
  //       if (url) {
  //         const link = document.createElement("a");
  //         link.href = url;
  //         link.download = "report_document.pdf";
  //         document.body.appendChild(link);
  //         link.click();
  //         document.body.removeChild(link);
  //       } else {
  //         toast.error("Failed to generate document");
  //       }
  //     },
  //     onError: (error) => {
  //       toast.error("Failed to generate document");
  //       console.error("Mutation error:", error);
  //     },
  //   });

  if (isPending || isRefetching) {
    return <LoadingQuotes />;
  }

  if (error || businessCanvasError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>
          Error loading report: {error?.message || businessCanvasError?.message}
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>No data available</p>
      </div>
    );
  }

  const hugoScore = data.data.hugo_score;
  const businessCanvas = businessCanvasData?.data.business_canvas;

  return (
    <div className="p-4 md:p-6 md:mt-16 max-w-6xl mx-auto font-thin ">
      <div className="flex items-center w-full">
        {/* {/* <Button
          variant="print"
          onClick={() =>
            window.open("https://www.hugoassist.no/chat-med-hugo", "_blank")
          }
        >
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button> */}
        <div className="flex gap-2 ms-auto">
          <Button size="icon" variant="print" onClick={() => window.print()} aria-label="Print">
            <Printer className="h-6 w-6" />
          </Button>
          <Button className="flex gap-2" variant="print" aria-label="Reload Report" onClick={() => { refetch(); refetchBusinessCanvas(); }}>
            <RefreshCw className="h-6 w-6" /> Oppdater
          </Button>

          {/* <Button
            variant="print"
            className="flex gap-1 w-[180px]"
            onClick={() => generateDocumentMutation()}
          >
            <div className="h-8 w-8 relative">
              {isDocumentGenerating ? (
                <motion.div
                  key="loading"
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.2,
                    ease: "linear",
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <LoaderCircleIcon className="h-5 w-5" />
                </motion.div>
              ) : (
                <div
                  key="download"
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <DownloadIcon className="h-5 w-5" />
                </div>
              )}
            </div>
            {isDocumentGenerating ? "Genererer..." : "Last ned dokument"}
          </Button> */}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mt-8">
        <div className="col-span-1 md:col-span-5 order-2 md:order-1">
          <h1 className="text-xl md:text-3xl text-title mb-4 font-bold">
            Bedriftsrapport for
            {caseName && <span> {caseName} </span>}
          </h1>
          <p className="text-sm md:text-base text-gray-600 mb-4">
            Hugo har basert på bedriftens opplysninger og kriteriene for
            evaluering gitt en score på:
          </p>
          <div className="flex w-full gap-4">
            <CircularProgress
              progress={
                Math.round(parseInt(hugoScore.general.general_score)) / 100
              }
            />
            {/* <WaterProgress
              progress={
                Math.round(parseInt(hugoScore.general.general_score)) / 100
              }
            /> */}
            {/* <ScoreCircle
              score={Math.round(parseInt(hugoScore.general.general_score))}
              scale={3}
            /> */}
            <div className="text-sm md:text-base text-gray-600 mb-4 text-justify">
              &quot;{hugoScore.general.general_analysis}&quot;
            </div>
          </div>
        </div>
        <div className="col-span-1 order-1 md:order-2 w-36 md:w-full mx-auto">
          <Image
            src={hugo}
            alt="Hugo"
            className="object-cover object-right w-full"
          />
        </div>
        <div className="col-span-1 md:col-span-6 order-3">
          <Tabs defaultValue="score" className="">
            <TabsList className="flex justify-end">
              <TabsTrigger value="score">Hugo Report</TabsTrigger>
              <TabsTrigger
                value="canvas"
                disabled={!businessCanvas || businessCanvasPending}
              >
                Business Canvas
              </TabsTrigger>
            </TabsList>

            <TabsContent value="score">
              <BusinessScore hugoScore={hugoScore} />
            </TabsContent>
            <TabsContent value="canvas">
              {businessCanvas && (
                <BusinessCanvas businessCanvas={businessCanvas} />
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
