"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ChevronLeft } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { setCookie } from "../utils/cookieUtils";
import axiosInstance from "@/utils/axios";
import { useGoogleLogin } from "@react-oauth/google";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import googleIcon from "../assets/google-icon.png";
import linkedinIcon from "../assets/linkedin-icon.png";
import appleIcon from "../assets/apple-icon.png";

import { googleLogin } from "@/app/api/googleLogin";
import { appleLogin } from "@/app/api/appleLogin";
import { linkedinLogin } from "@/app/api/linkedinLogin";

import AppleSignin from 'react-apple-signin-auth';
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { linkedinLogin } from "@/app/api/linkedinLogin";

interface FormData {
  email: string;
  password: string;
}
const linkedinClient = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID || "";

export const LoginForm = ({
  onLoginSuccess,
  onBack,
}: {
  onLoginSuccess: () => void;
  onBack: () => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams()

  const linkedinLoginCode = searchParams.get('code')


  const onSubmit = async (data: FormData) => {
    setError("");
    setIsLoading(true);

    try {
      const response = await axiosInstance.post(`/api/login/`, data, {
        withCredentials: true,
      });

      const responseData = response.data as
        | {
          access_token: string;
          refresh_token: string;
        }
        | {
          error: string;
        };
      if (response.status === 200 && "access_token" in responseData) {
        setCookie("access_token", responseData.access_token);
        setCookie("refresh_token", responseData.refresh_token);
        onLoginSuccess();
      } else {
        setError(
          "error" in responseData
            ? responseData.error
            : "Login failed. Please try again."
        );
      }
    } catch (e) {
      console.error(e);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const googleLoginMutation = useMutation({
    mutationFn: googleLogin,
    onSuccess: (responseData) => {
      setCookie("access_token", responseData.access_token);
      setCookie("refresh_token", responseData.refresh_token);
      onLoginSuccess();
    },
    onError: () => {
      toast.error("Failed to login using google");
    },
  });
  const linkedInLoginMutation = useMutation({
    mutationFn: linkedinLogin,
    onSuccess: (responseData) => {
      setCookie("access_token", responseData.access_token);
      setCookie("refresh_token", responseData.refresh_token);
      onLoginSuccess();
    },
    onError: () => {
      toast.error("Failed to login using linkedin");
    },
  })

  const appleLoginMutation = useMutation({
    mutationFn: appleLogin,
    onSuccess: (responseData) => {
      setCookie("access_token", responseData.access_token);
      setCookie("refresh_token", responseData.refresh_token);
      onLoginSuccess();
    },
    onError: () => {
      toast.error("Failed to login using Apple");
    },
  });

  const linkedinLoginMutation = useMutation({
    mutationFn: linkedinLogin,
    onSuccess: (responseData) => {
      setCookie("access_token", responseData.access_token);
      setCookie("refresh_token", responseData.refresh_token);
      onLoginSuccess();
    },
    onError: () => {
      toast.error("Failed to login using LinkedIn");
    },
  });

  const loginWithGoogle = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      googleLoginMutation.mutate({
        code: tokenResponse.code,
        redirect_uri: window.location.origin,
      });
    },
    onError: () => {
      console.log("Google Login Failed");
      toast.error("Google login failed");
    },
    flow: "auth-code",
  });

  const loginWithLinkedin = () => {
    const redirectUri = `${window.location.origin}/login`
    const linkedinRedirectUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${linkedinClient}&redirect_uri=${redirectUri}&scope=email,openid,profile`
    window.location.href = linkedinRedirectUrl
  }

  useEffect(() => {
    if (linkedinLoginCode) {
      linkedInLoginMutation.mutate({ code: linkedinLoginCode, redirect_uri: `${window.location.origin}/login` })
    }

  }, [])

  return (
    <div className="flex flex-col items-center max-w-md mx-auto p-4 text-center h-screen space-y-6 bg-white">
      <div className="flex items-center justify-start w-full">
        <Button variant="ghost" onClick={onBack} size="sm">
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
      </div>
      <div className="space-y-2 w-full">
        <div className="text-xl font-bold text-left text-primary">
          Kom i gang ved å logge på
        </div>
        <div className=" text-sm text-left font-light">
          Skriv inn din epost-adresse og passord for å fortsette
        </div>
      </div>
      <div className="w-full flex flex-col gap-2">
        <Button
          className="w-full bg-white text-[#5292A7] border-[#5292A7] border-1 hover:bg-white flex gap-2"
          onClick={() => loginWithGoogle()}
          disabled={googleLoginMutation.isPending}
        >
          <Image
            src={googleIcon}
            alt="google"
            objectFit="contain"
            className="h-5 w-5"
          />
          <span className="w-36">
            {googleLoginMutation.isPending ? "Logging in..." : "Fortsett med Google"}
          </span>
        </Button>

        <Button
          className="w-full bg-white text-[#5292A7] border-[#5292A7] border-1 hover:bg-white p-0"
          disabled={appleLoginMutation.isPending}
        >
          <AppleSignin
            authOptions={{
              clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID || "",
              scope: "email name",
              redirectURI: window.location.origin,
              state: "apple-login-state",
              usePopup: true,
            }}
            uiType="light"
            className="apple-auth-btn w-full"
            onSuccess={(response: any) => {
              console.log("Apple login success:", response);
              const authCode = response.authorization?.code || response.code;
              if (authCode) {
                appleLoginMutation.mutate({
                  code: authCode,
                  redirect_uri: typeof window !== 'undefined' ? window.location.origin : "",
                });
              } else {
                console.error("No authorization code received:", response);
                toast.error("Apple login failed - no authorization code");
              }
            }}
            onError={(error: any) => {
              console.error("Apple login error:", error);
              toast.error("Failed to login using Apple");
            }}
            render={(props: any) => (
              <div
                {...props}
                className="flex gap-2 items-center justify-center w-full p-2 cursor-pointer"
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <Image
                  src={appleIcon}
                  alt="apple"
                  className="h-5 w-5"
                  width={20}
                  height={20}
                />
                <span className="w-36">
                  {appleLoginMutation.isPending ? "Logging in..." : "Fortsett med Apple"}
                </span>
              </div>
            )}
          />
        </Button>

        {/* LinkedIn Login Button */}
        <Button
          className="w-full bg-white text-[#5292A7] border-[#5292A7] border-1 hover:bg-white flex gap-2"
          onClick={() => loginWithLinkedin()}
        >
          <Image
            src={linkedinIcon}
            alt="linkedin"
            objectFit="contain"
            className="h-5 w-5"
          />
          <span className="w-36">
            {linkedinLoginMutation.isPending ? "Logging in..." : "Fortsett med LinkedIn"}
          </span>
        </Button>
      </div>

      <div className="relative flex items-center py-1 w-full">
        <div className="flex-grow border-t border-gray-300"></div>
        <span className="flex-shrink mx-2 text-gray-500">or</span>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="mb-4">
          <label htmlFor="email" className="sr-only">
            e-post
          </label>
          <Input
            type="email"
            id="email"
            {...register("email", { required: "E-post er påkrevd" })}
            placeholder="Skriv inn din e-post"
            className={`w-full p-4 border-none rounded-xl ${errors.email
              ? "border-red-500 ring-1 ring-red-500"
              : "border-gray-300"
              }`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">
              {errors.email.message as string}
            </p>
          )}
        </div>

        <div className="mb-4">
          <label htmlFor="password" className="sr-only">
            passord
          </label>
          <Input
            type="password"
            id="password"
            {...register("password", { required: "Passord er påkrevd" })}
            placeholder="Skriv inn ditt passord"
            className={`w-full p-4 border-none rounded-xl ${errors.password
              ? "border-red-500 ring-1 ring-red-500"
              : "border-gray-300"
              }`}
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">
              {errors.password.message as string}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full rounded-xl"
          disabled={isLoading}
        >
          {isLoading ? "Logger inn..." : "Logg på"}
        </Button>
      </form>
    </div>
  );
};