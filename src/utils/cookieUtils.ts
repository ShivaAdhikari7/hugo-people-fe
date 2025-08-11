import Cookies from "js-cookie";

interface CookieOptions {
  expires?: number;
  sameSite?: "Lax" | "Strict" | "None";
  secure?: boolean;
  path?: string;
}

export const setCookie = (
  name: string,
  value: string,
  options: CookieOptions = {}
) => {
  try {
    // First try with standard secure options
    Cookies.set(name, value, {
      expires: options.expires || 365,
      sameSite: "None",
      secure: true,
      path: "/",
    });

    // Verify the cookie was set
    const testCookie = Cookies.get(name);
    if (!testCookie) {
      console.warn(
        `Primary cookie setting failed for ${name}, trying fallback...`
      );
      // Fallback to simpler options
      Cookies.set(name, value, {
        expires: options.expires || 365,
        path: "/",
      });
    }

    return true;
  } catch (error) {
    console.error("Error setting cookie:", error);
    return false;
  }
};

export const getCookie = (name: string) => {
  return Cookies.get(name);
};

export const removeCookie = (name: string) => {
  return Cookies.remove(name, { path: "/" });
};
