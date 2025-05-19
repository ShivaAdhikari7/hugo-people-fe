import axiosInstance from "@/utils/axios";

export async function generateCompanyReport(caseId: number) {
  try {
    const response = await axiosInstance.get(
      `/api/company_report?case_id=${caseId}`
    );

    if (response.status !== 200) {
      throw new Error("Failed to fetch company report");
    }

    const data = response.data;
    return data;
  } catch (error) {
    console.error("Error generating company report:", error);
    return null;
  }
}
