"use client";
import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Questrial } from "next/font/google";
import "./globals.css";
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
  useEffect(() => {
    document.title = "Hugo Assist";
  }, []);

  return (
    <html lang="en" className={questrial.className}>
      <body>
        <QueryClientProvider client={queryClient}>
          <div id="root" className="flex flex-col h-screen font-satoshi">
            <div className="">{children}</div>
          </div>
          <Toaster />
        </QueryClientProvider>
      </body>
    </html>
  );
}
