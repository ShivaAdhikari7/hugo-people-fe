import { appleLogin } from "@/app/api/appleLogin";
import { linkedinLogin } from "@/app/api/linkedinLogin";
import { setCookie } from "@/utils/cookieUtils";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useGoogleLogin } from '@react-oauth/google';
import { googleLogin } from '@/app/api/googleLogin';
import { toast } from 'sonner';
import axiosInstance from "@/utils/axios";
import { useState } from "react";

export interface LoginFormData {
    email: string;
    password: string;
}

const useLogin = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLoginSuccess = (accessToken: string, refresh_token: string, email?: string) => {
        setCookie("access_token", accessToken);
        setCookie("refresh_token", refresh_token);
        if (email) {
            setCookie("user_email", email);
        }
        router.push("/use-cases");
    };

    const onLoginSubmit = async (data: LoginFormData) => {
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
                handleLoginSuccess(responseData.access_token, responseData.refresh_token, data.email);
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


    const appleLoginMutation = useMutation({
        mutationFn: appleLogin,
        onSuccess: (responseData) => {
            handleLoginSuccess(responseData.access_token, responseData.refresh_token, responseData.email);

        },
        onError: () => {
            toast.error("Failed to login using Apple. Please try again.");
        },
    });

    const googleLoginMutation = useMutation({
        mutationFn: googleLogin,
        onSuccess: (responseData) => {
            handleLoginSuccess(responseData.access_token, responseData.refresh_token, responseData.email);
        },
        onError: () => {
            toast.error("Failed to login using Google. Please try again.");
        },
    });

    const linkedinLoginMutation = useMutation({
        mutationFn: linkedinLogin,
        onSuccess: (responseData) => {
            handleLoginSuccess(responseData.access_token, responseData.refresh_token, responseData.email);
        },
        onError: () => {
            toast.error("Failed to login using LinkedIn. Please try again.");
        },
    });

    const loginWithGoogle = useGoogleLogin({
        onSuccess: (tokenResponse) => {
            googleLoginMutation.mutateAsync({
                code: tokenResponse.code,
                redirect_uri: window.location.origin,
            });
        },
        onError: () => {
            console.log("Google Login Failed");
            toast.error("Failed to login using LinkedIn. Please try again.");
        },
        flow: "auth-code",
    });

    return {
        handleLoginSuccess,
        appleLoginMutation,
        loginWithGoogle,
        linkedinLoginMutation,
        googleLoginMutation,
        onLoginSubmit,
        loginLoading: isLoading,
        loginError: error
    }
}

export default useLogin