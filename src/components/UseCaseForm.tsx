"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ChevronLeft } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import Image from "next/image";
import hugoImg2 from "../assets/hugo-img-2.png";
import hugoImg3 from "../assets/hugo-img-3.png";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { LogOut } from "lucide-react";
import { CircleX } from "lucide-react";
import { CUSTOMER_TYPE } from "@/utils/constants";
import axiosInstance from "@/utils/axios";
import { AxiosError } from "axios";
interface UseCaseType {
  case_complete: boolean;
  completion_percent: number;
  created_at: string;
  current_category_number: number;
  current_category_question: number;
  id: number;
  messages: number;
  name: string;
  user: number;
}

interface UseCaseTypeResponse {
  data: UseCaseType[];
  success?: string;
  error?: string;
}

interface FormData {
  useCaseInput: string;
}

interface ResponseData {
  data: { id: number } & { [key: string]: unknown };
  error?: string; // Make `error` optional in the response
}

function DropdownMenuComponent({ onBack }: { onBack: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <EllipsisVertical className="h-4 w-4 cursor-pointer" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-20 p-0 rounded-md absolute right-0 top-0">
        <DropdownMenuItem className="p-2">
          <Button
            // variant="ghost"
            className=" bg-transparent text-black rounded-md hover:bg-transparent w-full flex items-center justify-start gap-1 group"
            onClick={onBack}
          >
            <LogOut className="text-black group-hover:text-red-400"></LogOut>
            <span className="group-hover:text-red-400">Logge ut</span>
          </Button>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-2">
          <Button
            // variant="ghost"
            className="bg-transparent text-black rounded-md hover:bg-transparent w-full flex items-center justify-start gap-2"
          // onClick={() => setShowExistingUseCases(false)}
          >
            <CircleX className="text-black"></CircleX>
            Lukke
          </Button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const UseCaseForm = ({
  loginToken,
  onBack,
  setUseCase,
}: {
  loginToken: string;
  setUseCase: (useCaseName: string, useCaseId: number) => void;
  onBack: () => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>();
  const [isCreating, setIsCreating] = useState(false);
  const [showExistingUseCases, setShowExistingUseCases] = useState(false);

  // Replace the manual fetch with React Query
  const { data: useCases, isLoading } = useQuery<UseCaseType[]>({
    queryKey: ["useCases", loginToken, CUSTOMER_TYPE],
    queryFn: async () => {
      const response = await axiosInstance.get(
        `/api/case_study/?customer_type=${CUSTOMER_TYPE}`
      );
      if (response.status !== 200) {
        throw new Error("Failed to fetch use cases");
      }
      const useCaseResponse = response.data as UseCaseTypeResponse;
      return useCaseResponse.data;
    },
    enabled: !!loginToken,
  });
  const onSubmit = async (data: FormData) => {
    setIsCreating(true);

    if (data.useCaseInput === "") {
      toast.error("Bedriftsnavn må være minst 3 tegn");
      setIsCreating(false);
      return;
    } else if (
      useCases &&
      useCases.some((useCase) => useCase.name === data.useCaseInput)
    ) {
      toast.error("Bedriftsnavn må være unikt");
      setIsCreating(false);
      return;
    }
    try {
      const response = await axiosInstance.post(`/api/case_study/`, {
        name: data.useCaseInput,
        customer_type: CUSTOMER_TYPE,
      });
      const responseData = response.data as ResponseData
      if (response.status === 201) {
        setUseCase(data.useCaseInput, responseData.data.id);
        reset();
      } else if (response.status === 400) {
        toast.error("casestudie med dette navnet eksisterer allerede.");
      } else {
        throw new Error(responseData.error || "Failed to create use case");
      }
    } catch (e) {
      const error = e as AxiosError<ResponseData>
      if (error?.response?.data.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsCreating(false);
    }
  };

  const getUseCase = () => {
    setShowExistingUseCases(true);
  };

  const handleUseCaseClick = (useCase: UseCaseType) => {
    return () => {
      setUseCase(useCase.name, useCase.id);
    };
  };

  if (showExistingUseCases) {
    return (
      <div className="flex flex-col items-center max-w-md mx-auto text-center h-screen space-y-6 bg-white p-4">
        <div className="flex items-center justify-start w-full">
          <Button
            variant="ghost"
            onClick={() => setShowExistingUseCases(false)}
          >
            <ChevronLeft className="h-6 w-6" />
            Tilbake
          </Button>
        </div>

        <div className="flex justify-center w-full">
          <Image
            src={hugoImg3}
            alt="Existing Use Cases"
            objectFit="contain"
            className="h-32 w-36"
          />
        </div>

        <div className="w-full">
          <h3 className="text-xl font-semibold mb-4">Velg bedrift</h3>
          <div className="grid grid-cols-1 gap-4 overflow-y-auto max-h-96">
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Henter...</p>
              </div>
            ) : useCases && useCases.length > 0 ? (
              useCases.map((useCase) => (
                <Button
                  key={useCase.id}
                  variant="outline"
                  onClick={handleUseCaseClick(useCase)}
                >
                  {useCase.name}
                </Button>
              ))
            ) : (
              <div className="text-center py-8 space-y-3">
                <p className="text-muted-foreground">
                  Du har ingen eksisterende bedrifter
                </p>
                <Button
                  variant="outline"
                  onClick={() => setShowExistingUseCases(false)}
                >
                  Opprett ny bedrift
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center max-w-md mx-auto text-center h-screen space-y-6 bg-white p-4">
      <div className="flex items-center justify-between w-full">
        <Button variant="ghost" onClick={onBack}>
          <ChevronLeft className="h-6 w-6" />
          Tilbake
        </Button>
        <DropdownMenuComponent onBack={onBack} />
      </div>

      <div className="flex justify-center w-full">
        <Image
          src={hugoImg2}
          alt="Create Use Case"
          objectFit="contain"
          className="h-36 w-36"
        />
      </div>

      <div className="space-y-2 w-full">
        <div className="text-xl font-bold text-left text-primary">
          Velg bedrift
        </div>
        <div className=" text-sm text-left font-light">
          Legg til en ny bedrift, eller velg en du har fra før
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
        <div className="w-full">
          <Input
            type="text"
            id="useCaseInput"
            {...register("useCaseInput", {
              required: "Brukstilfelleinput er påkrevd.",
              maxLength: {
                value: 64,
                message: "Maks 64 tegn tillatt.",
              },
            })}
            placeholder="Skriv inn bedriftsnavn"
            className={`w-full p-4 border-none rounded-xl ${errors.useCaseInput ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
          />
          {errors.useCaseInput && (
            <p className="text-red-500 text-sm mt-1">
              {errors.useCaseInput.message as string}
            </p>
          )}
        </div>
        <div className="flex flex-col space-y-4 w-full">
          <Button
            type="submit"
            disabled={isCreating}
            className="w-full rounded-xl"
          >
            {isCreating ? "Oppretter..." : "Opprett ny case"}
          </Button>
          <Button
            onClick={getUseCase}
            disabled={isLoading}
            variant="outline"
            className="w-full rounded-xl"
          >
            {isLoading ? "Henting..." : "Hent tidligere case"}
          </Button>
        </div>
      </form>
    </div>
  );
};
