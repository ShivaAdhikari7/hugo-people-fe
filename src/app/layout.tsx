"use client";
import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Questrial } from "next/font/google";
import "./globals.css";
import { Toaster } from "../components/ui/sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
const questrial = Questrial({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});
const googleClient = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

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
          <GoogleOAuthProvider clientId={googleClient}>
            <div id="root" className="flex flex-col h-screen font-satoshi">
              <div className="">{children}</div>
            </div>
          </GoogleOAuthProvider>
          <Toaster />
        </QueryClientProvider>
      </body>
    </html>
  );
}
