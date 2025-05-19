import axiosInstance from "@/utils/axios";
import { BusinessCanvasType } from "@/types";

export async function generateBusinessCanvas(caseId: number) {
  try {
    const response = await axiosInstance.get(`/api/bmc?case_id=${caseId}`);

    if (response.status !== 200) {
      throw new Error("Failed to fetch business canvas");
    }

    const data = response.data as BusinessCanvasType;
    return data;
  } catch (error) {
    console.error("Error generating business canvas:", error);
    return null;
  }
}
