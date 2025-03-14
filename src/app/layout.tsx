"use client";
import React, { useState } from "react";
import Script from "next/script";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Questrial } from "next/font/google";

// import { SDKUsageDemo } from "../components/SDKUsageDemo";
// import { StartHugo } from "../components/getStarted";

import { MiroSDKInit } from "../components/SDKInit";
import "../assets/tailwind.css";
import { Toaster } from "../components/ui/sonner";
const questrial = Questrial({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html lang="en" className={questrial.className}>
      <body>
        <QueryClientProvider client={queryClient}>
          <Script
            src="https://miro.com/app/static/sdk/v2/miro.js"
            strategy="beforeInteractive"
          />
          <MiroSDKInit />
          <div id="root" className="flex flex-col h-screen font-satoshi">
            <div className="">{children}</div>
          </div>
          <Toaster />
        </QueryClientProvider>
      </body>
    </html>
  );
}
