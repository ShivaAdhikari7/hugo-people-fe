import Cookies from "js-cookie";

export async function generateCompanyReport(caseName) {
  const url = process.env.NEXT_PUBLIC_BACKEND_URL;
  const token = Cookies.get("inputToken");
  try {
    const response = await fetch(
      `${url}/api/hugo_score?case_name=${caseName}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch company report");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error generating company report:", error);
    return null;
  }
}
