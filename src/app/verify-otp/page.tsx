"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { setCookie, removeCookie } from "@/utils/cookieUtils";
import { RenderProps, SlotProps } from "input-otp";
import { toast } from "sonner";
import axiosInstance from "@/utils/axios";
function VerifyOTP() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (!email) {
      router.push("/guest-login");
    }
  }, [email, router]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => {
        setResendCooldown(resendCooldown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: { email: string; otp: string }) => {
      const response = await axiosInstance.post(
        `/api/login/verify_otp/`,
        data,
        {
          withCredentials: true,
        }
      );
      const responseData = response.data as
        | {
          error: string;
        }
        | {
          access_token: string;
          refresh_token: string;
        };
      // fix the recurrence of this log
      console.log(responseData, "responseData");

      if (response.status !== 200) {
        throw new Error(
          "error" in responseData
            ? responseData.error
            : "OTP verification failed. Please try again."
        );
      }
      return responseData;
    },
    onSuccess: (data) => {
      if ("access_token" in data) {
        setCookie("access_token", data.access_token);
        setCookie("refresh_token", data.refresh_token);
        router.push("/use-cases");
      }
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const resendOtpMutation = useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.post(
        `/api/login/verify_email/`,
        {
          email,
        },
        {
          withCredentials: true,
        }
      );

      const responseData = response.data as { error: string };
      if (response.status !== 200) {
        throw new Error(
          responseData.error || "Could not resend OTP. Please try again."
        );
      }
      return responseData;
    },
    onSuccess: () => {
      setResendCooldown(15);
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const onBack = () => {
    removeCookie("access_token");
    removeCookie("refresh_token");
    removeCookie("ongoingUseCase");
    removeCookie("ongoingUseCaseId");
    router.push("/guest-login");
  };

  useEffect(() => {
    toast.warning(
      "Fikk du ingen kode på e-post? Sjekk om den har havnet i søppelpost!Fikk du ingen kode på e-post? Sjekk om den har havnet i søppelpost!",
      {
        style: {
          width: "30rem",
          // textAlign: "justify",
        },
      }
    );
  }, []);

  useEffect(() => {
    if (otp.length === 6) {
      verifyOtpMutation.mutate({
        email,
        otp,
      });
    }
  }, [otp, email]); // should not add verifyOtpMutation as a dependency; useEffect will run multiple times

  return (
    <div className="flex flex-col items-center max-w-md mx-auto p-4 text-center h-screen space-y-6 bg-white">
      <div className="flex items-center justify-start w-full">
        <Button variant="ghost" onClick={onBack} size="sm">
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
      </div>
      <div className="space-y-2">
        <div className="text-xl font-bold text-left text-primary">
          Verifiser din e-post
        </div>
        <div className="text-muted-foreground text-sm text-left font-light">
          Vennligst skriv inn 6-sifret kode som ble sendt til{" "}
          <span className="font-semibold">{email}</span>
        </div>
      </div>

      <div className="w-full space-y-6">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="flex justify-center">
          <InputOTP
            value={otp}
            onChange={setOtp}
            maxLength={6}
            render={({ slots }: RenderProps) => (
              <InputOTPGroup className="gap-4">
                {slots.map((slot: SlotProps, index: number) => (
                  <InputOTPSlot
                    className="ring-secondary"
                    key={index}
                    {...slot}
                  />
                ))}
              </InputOTPGroup>
            )}
          />
        </div>
        <div className="flex justify-center items-center gap-2 text-sm text-muted-foreground">
          <span>Har du ikke mottatt en kode?</span>
          <Button
            variant="link"
            className="p-0 h-auto font-normal text-primary"
            onClick={() => resendOtpMutation.mutate()}
            disabled={resendOtpMutation.isPending || resendCooldown > 0}
          >
            {resendOtpMutation.isPending
              ? "Sender..."
              : resendCooldown > 0
                ? `Send på nytt (${resendCooldown}s)`
                : "Send på nytt"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default VerifyOTP;
