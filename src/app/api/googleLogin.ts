import axiosInstance from "@/utils/axios";

interface GoogleLoginResponse {
  success: string;
  refresh_token: string;
  access_token: string;
  email: string
}

export async function googleLogin({
  code,
  redirect_uri,
}: {
  code: string;
  redirect_uri: string;
}): Promise<GoogleLoginResponse> {
  try {
    const response = await axiosInstance.post(`/api/login/google/`, {
      code,
      redirect_uri,
    });

    if (response.status !== 200) {
      throw new Error("Failed to login using google.");
    }

    const data = response.data as GoogleLoginResponse;
    return data;
  } catch (error) {
    console.error("Error loggin in", error);
    throw new Error("Failed to login using google.");
  }
}
