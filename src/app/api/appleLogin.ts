import axiosInstance from "@/utils/axios";

interface AppleLoginResponse {
  success: string;
  refresh_token: string;
  access_token: string;
  email: string
}

export async function appleLogin({
  code,
  redirect_uri,
}: {
  code: string;
  redirect_uri: string;
}): Promise<AppleLoginResponse> {
  try {
    const response = await axiosInstance.post(`/api/login/apple/`, {
      code,
      redirect_uri,
    });

    if (response.status !== 200) {
      throw new Error("Failed to login using Apple.");
    }

    const data = response.data as AppleLoginResponse;
    return data;
  } catch (error) {
    console.error("Error logging in with Apple", error);
    throw new Error("Failed to login using Apple.");
  }
}