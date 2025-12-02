"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/utils/axios";
import { AxiosError } from "axios";
interface FormValues {
  email: string;
}

function GuestLogin() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();
  const [error, setError] = useState("");

  const verifyEmailMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await axiosInstance.post(
        `/api/login/verify_email/`,
        data
      );
      const responseData = response.data as { error: string };
      if (response.status !== 200) {
        throw new Error(
          responseData.error || "Login failed. Please try again."
        );
      }
      return responseData;
    },
    onSuccess: (_, variables) => {
      // Fix variables types
      router.push(`/verify-otp?email=${encodeURIComponent(variables.email)}`);
    },
    onError: (error) => {
      const axiosError = error as AxiosError<{ error: string }>
      setError(axiosError?.response?.data?.error || axiosError?.message || "Something went wrong");
    },
  });

  const onBack = () => {
    router.push("/");
  };

  const onSubmit = handleSubmit((data) => {
    setError("");
    // router.push(`/verify-otp?email=${encodeURIComponent(data.email)}`);
    verifyEmailMutation.mutate(data);
  });

  return (
    <div className="flex flex-col items-center max-w-md mx-auto p-4 text-center h-screen space-y-6 bg-white">
      <div className="flex items-center justify-start w-full">
        <Button variant="ghost" onClick={onBack} size="sm">
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
      </div>
      <div className="space-y-2">
        <div className="text-xl font-bold text-left text-secondary">
          Logg inn som midlertidig bruker
        </div>
        <div className="text-muted-foreground text-sm text-left font-light">
          Skriv inn brukernavn og passord nedenfor, så kan vi komme i gang!
        </div>
      </div>
      <form onSubmit={onSubmit} className="w-full space-y-6">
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
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full rounded-xl"
          disabled={verifyEmailMutation.isPending}
        >
          {verifyEmailMutation.isPending
            ? "Logger inn..."
            : "Fortsett som gjest"}
        </Button>
      </form>
    </div>
  );
}

export default GuestLogin;
