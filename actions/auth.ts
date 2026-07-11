"use server";

import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  // Attempt login via mock user database
  const users = await db.getUsers();
  const matchedUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (matchedUser) {
    // Save user info in a cookie session (for mock mode)
    const cookieStore = await cookies();
    cookieStore.set("crm_session", JSON.stringify(matchedUser), {
      path: "/",
      httpOnly: false, // Accessible to client-side code to check user info
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });
    
    return { success: true, user: matchedUser };
  }

  return { error: "Invalid credentials." };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("crm_session");
  return redirect("/login");
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const session = cookieStore.get("crm_session")?.value;
  if (!session) return null;
  try {
    return JSON.parse(session);
  } catch {
    return null;
  }
}
