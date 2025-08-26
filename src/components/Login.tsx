"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ChevronLeft } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { setCookie } from "../utils/cookieUtils";
import axiosInstance from "@/utils/axios";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
interface FormData {
  email: string;
  password: string;
}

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

  return (
    <GoogleOAuthProvider clientId="<your_client_id>">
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
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            console.log(credentialResponse);
          }}
          onError={() => {
            console.log("Login Failed");
          }}
        />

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
              className={`w-full p-4 border-none rounded-xl ${
                errors.email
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
              className={`w-full p-4 border-none rounded-xl ${
                errors.password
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
    </GoogleOAuthProvider>
  );
};
