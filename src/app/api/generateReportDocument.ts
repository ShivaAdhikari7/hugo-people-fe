import axiosInstance from "@/utils/axios";

export interface GenerateReportDocumentResponse {
  success: string;
  data: {
    report_url: string;
  };
}

export async function generateCompanyReportDocument(caseId: number) {
  try {
    const response = await axiosInstance.get(
      `/api/generate-report?case_id=${caseId}`
    );

    if (response.status !== 200) {
      throw new Error("Failed to generate report document ");
    }

    const data = response.data as GenerateReportDocumentResponse;
    return data;
  } catch (error) {
    console.error("Error generating company report document:", error);
    return null;
  }
}
