"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { ChevronLeft } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { toast } from "sonner";

import googleIcon from "../assets/google-icon.png";
import linkedinIcon from "../assets/linkedin-icon.png";
import appleIcon from "../assets/apple-icon.png";
import AppleSignin, { AppleAuthResponse } from 'react-apple-signin-auth';
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import useLogin, { LoginFormData } from "@/hooks/useLogin";

const linkedinClient = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID || "";

export const LoginForm = ({
  onBack,
}: {
  onBack: () => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const searchParams = useSearchParams()
  const linkedinLoginCode = searchParams.get('code')
  const { onLoginSubmit, loginLoading, loginError, appleLoginMutation, loginWithGoogle, linkedinLoginMutation, googleLoginMutation } = useLogin()

  const loginWithLinkedin = () => {
    const redirectUri = `${window.location.origin}/login`
    const linkedinRedirectUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${linkedinClient}&redirect_uri=${redirectUri}&scope=email,openid,profile`
    window.location.href = linkedinRedirectUrl
  }

  useEffect(() => {
    if (linkedinLoginCode) {
      linkedinLoginMutation.mutateAsync({ code: linkedinLoginCode, redirect_uri: `${window.location.origin}/login` })
    }
  }, [])

  const isOIDLoading = linkedinLoginMutation.isPending || appleLoginMutation.isPending || googleLoginMutation.isPending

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
          Skriv inn e-post og passord, eller logg inn med Google, Apple eller LinkedIn.
        </div>
      </div>
      <div className="w-full flex flex-col gap-2">
        <Button
          className="w-full bg-white text-[#5292A7] border-[#5292A7] border-1 hover:bg-white flex gap-2"
          onClick={() => loginWithGoogle()}
          disabled={isOIDLoading}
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
          disabled={isOIDLoading}
        >
          <AppleSignin
            authOptions={{
              clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID || "",
              scope: "email name",
              redirectURI: typeof window !== 'undefined' ? window.location.origin : "",
              state: "apple-login-state",
              usePopup: true,
            }}
            uiType="light"
            className="apple-auth-btn w-full"
            onSuccess={(response: AppleAuthResponse) => {
              const authCode = response?.authorization?.code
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
            onError={(error: Error) => {
              console.error("Apple login error:", error);
              toast.error("Failed to login using Apple");
            }}
            render={(props: { onClick: () => void }) => (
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

        <Button
          className="w-full bg-white text-[#5292A7] border-[#5292A7] border-1 hover:bg-white flex gap-2"
          onClick={() => loginWithLinkedin()}
          disabled={isOIDLoading}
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

      <form onSubmit={handleSubmit(onLoginSubmit)} className="w-full space-y-6">
        {loginError && <p className="text-red-500 mb-4">{loginError}</p>}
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
          disabled={loginLoading || isOIDLoading}
        >
          {loginLoading ? "Logger inn..." : "Logg på"}
        </Button>
      </form>
    </div>
  );
};