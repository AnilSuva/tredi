"use server";

import { cookies } from "next/headers";
import setCookieParser from "set-cookie-parser";
import { loginSchema, LoginInput, registerSchema, RegisterInput } from "@/src/lib/validation/auth";

export async function registerUserAction(data: RegisterInput) {
  // Re-validate on the server (Security best practice)
  const validatedData = registerSchema.safeParse(data);
  
  if (!validatedData.success) {
    return { error: "Invalid registration data provided." };
  }

  try {
    // Forward the payload to your Express monolith
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validatedData.data),
    });

    const result = await response.json();

    if (!response.ok) {
      return { error: result.error || "Failed to register user." };
    }

    // Forward the HTTP-only cookie from Express to the browser
    const setCookieHeader = response.headers.get("set-cookie");
    if (setCookieHeader) {
      const parsedCookies = setCookieParser.parse(setCookieHeader);
      
      const cookieStore = await cookies();
      parsedCookies.forEach((cookie) => {
        cookieStore.set({
          name: cookie.name,
          value: cookie.value,
          httpOnly: cookie.httpOnly,
          secure: cookie.secure,
          sameSite: cookie.sameSite as "strict" | "lax" | "none" | undefined,
          maxAge: cookie.maxAge,
          path: cookie.path,
        });
      });
    }

    return { success: true, user: result };
  } catch (error) {
    return { error: "An unexpected server error occurred." };
  }
}

export async function loginUserAction(data: LoginInput) {
  // Re-validate on the server
  const validatedData = loginSchema.safeParse(data);
  
  if (!validatedData.success) {
    return { error: "Invalid login data provided." };
  }

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validatedData.data),
    });

    const result = await response.json();

    if (!response.ok) {
      return { error: result.error || "Failed to login." };
    }

    // Forward the HTTP-only cookie from Express to the browser
    const setCookieHeader = response.headers.get("set-cookie");
    if (setCookieHeader) {
      const parsedCookies = setCookieParser.parse(setCookieHeader);
      
      const cookieStore = await cookies();
      parsedCookies.forEach((cookie) => {
        cookieStore.set({
          name: cookie.name,
          value: cookie.value,
          httpOnly: cookie.httpOnly,
          secure: cookie.secure,
          sameSite: cookie.sameSite as "strict" | "lax" | "none" | undefined,
          maxAge: cookie.maxAge,
          path: cookie.path,
        });
      });
    }

    return { success: true, user: result };
  } catch (error) {
    return { error: "An unexpected server error occurred." };
  }
}
