import axiosInstance from "@/utils/axios";

export async function generateBusinessCanvas(caseId: number) {
  try {
    const response = await axiosInstance.get(`/api/bmc?case_id=${caseId}`);

    if (response.status !== 200) {
      throw new Error("Failed to fetch business canvas");
    }

    const data = response.data;
    return data;
  } catch (error) {
    console.error("Error generating business canvas:", error);
    return null;
  }
}
