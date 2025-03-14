import Cookies from "js-cookie";

export async function generateBusinessCanvas(caseName) {
  const url = process.env.NEXT_PUBLIC_BACKEND_URL;
  const token = Cookies.get("inputToken");
  try {
    const response = await fetch(`${url}/api/bmc?case_name=${caseName}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch business canvas");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error generating business canvas:", error);
    return null;
  }
}
