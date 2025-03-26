"use client";
import BusinessCanvas from "./BusinessCanvas";
import BusinessScore from "./BusinessScore";
import hugo from "@/assets/hugo.png";
import Image from "next/image";
import { getCookie } from "@/utils/cookieUtils";
import { useState } from "react";
import { ChevronLeft, Printer } from "lucide-react";
import { generateCompanyReport } from "../api/generateCompanyReport";
import LoadingQuotes from "./LoadingQuotes";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { generateBusinessCanvas } from "../api/generateBusinessCanvas";
import { ReportResultType } from "@/types";

export default function CompanyReport() {
  const [caseId] = useState(getCookie("ongoingUseCaseId") || 0);
  const [caseName] = useState(getCookie("ongoingUseCase") || "");
  const { data, isPending, error } = useQuery<ReportResultType>({
    queryKey: ["companyReport"],
    queryFn: () => generateCompanyReport(Number(caseId)),
    enabled: !!caseId,
    // staleTime: Infinity,
  });

  const {
    data: businessCanvasData,
    isPending: businessCanvasPending,
    error: businessCanvasError,
  } = useQuery({
    queryKey: ["businessCanvas"],
    queryFn: () => generateBusinessCanvas(Number(caseId)),
    enabled: !!caseId,
    staleTime: Infinity,
    // cacheTime: Infinity,
  });

  if (isPending) {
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
    <div className="p-4 md:p-8 md:mt-16 max-w-4xl mx-auto font-thin">
      <div className="flex justify-between items-center w-full">
        <Button
          variant="print"
          onClick={() =>
            window.open("https://www.hugoassist.no/chat-med-hugo", "_blank")
          }
        >
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
        <Button size="icon" variant="print" onClick={() => window.print()}>
          <Printer className="h-6 w-6" />
        </Button>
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
          <div className="flex w-full gap-4 items-center">
            <div className="text-4xl md:text-6xl font-light text-gray-800 mb-6 md:mb-8">
              {/* @ts-expect-error - MathML is not supported in Next.js */}
              <math xmlns="http://www.w3.org/1998/Math/MathML">
                {/* @ts-expect-error - MathML is not supported in Next.js */}
                <mfrac style={{ fontFamily: "Questrial", fontSize: "4.5rem" }}>
                  {/* @ts-expect-error - MathML is not supported in Next.js */}
                  <mn>
                    {Math.round(parseInt(hugoScore.general.general_score))}
                    {/* @ts-expect-error - MathML is not supported in Next.js */}
                  </mn>
                  {/* @ts-expect-error - MathML is not supported in Next.js */}
                  <mn>100</mn>
                  {/* @ts-expect-error - MathML is not supported in Next.js */}
                </mfrac>
                {/* @ts-expect-error - MathML is not supported in Next.js */}
              </math>
            </div>
            <div className="text-sm md:text-base text-gray-600 mb-4">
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
              <BusinessCanvas businessCanvas={businessCanvas} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
