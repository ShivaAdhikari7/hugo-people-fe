import axiosInstance from "@/utils/axios";
import { ReportResultType } from "@/types";
export async function generateCompanyReport(caseId: number) {
  try {
    const response = await axiosInstance.get(
      `/api/hugo_score?case_id=${caseId}`
    );

    if (response.status !== 200) {
      throw new Error("Failed to fetch company report");
    }

    const data = response.data as ReportResultType;
    return data;
  } catch (error) {
    console.error("Error generating company report:", error);
    return null;
  }
}
