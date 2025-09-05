import axiosInstance from "@/utils/axios";

interface LinkedinLoginResponse {
  success: string;
  refresh_token: string;
  access_token: string;
  email: string
}

export async function linkedinLogin({
  code,
  redirect_uri,
}: {
  code: string;
  redirect_uri: string;
}): Promise<LinkedinLoginResponse> {
  try {
    const response = await axiosInstance.post(`/api/login/linkedin/`, {
      code,
      redirect_uri,
    });

    if (response.status !== 200) {
      throw new Error("Failed to login using linkedin.");
    }

    const data = response.data as LinkedinLoginResponse;
    return data;
  } catch (error) {
    console.error("Error loggin in", error);
    throw new Error("Failed to login using linkedin.");
  }
}
