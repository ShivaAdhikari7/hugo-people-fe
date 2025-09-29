import axiosInstance from "@/utils/axios";

export interface ExportChatResponse {
  success: boolean
  data: {
    chat_history_url: string
  }
}
export async function exportChatHistory(caseId: number) {
  try {
    const response = await axiosInstance.get(
      `/api/chat_history?case_id=${caseId}`
    );

    if (response.status !== 200) {
      throw new Error("Failed to export chat history");
    }

    const data = response.data as ExportChatResponse;
    return data;
  } catch (error) {
    console.error("Error exporting chat history:", error);
    return null;
  }
}
