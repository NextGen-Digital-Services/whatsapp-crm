"use server";

import { cookies } from "next/headers";
import { db, User } from "@/lib/db";
import { redirect } from "next/navigation";

// Form input validator helpers
const isValidEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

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
    // Save user info in a cookie session
    const cookieStore = await cookies();
    cookieStore.set("crm_session", JSON.stringify(matchedUser), {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });
    
    return { success: true, user: matchedUser };
  }

  return { error: "Invalid credentials. Verify your email/password." };
}

export async function signup(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!name || !email || !password || !confirmPassword) {
    return { error: "All registration fields are required." };
  }

  if (!isValidEmail(email)) {
    return { error: "Please enter a valid email address." };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters long." };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  // Check duplicate email
  const usersList = await db.getUsers();
  const emailExists = usersList.some((u) => u.email.toLowerCase() === email.toLowerCase());

  if (emailExists) {
    return { error: "An account with this email address already exists." };
  }

  try {
    const newUser: User = {
      id: "user-" + Math.random().toString(36).substr(2, 9),
      name,
      email,
      role: "AGENT",
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 1000000)}?w=150`,
      createdAt: new Date(),
      updatedAt: new Date(),
      teamId: "team-1",
    };

    usersList.push(newUser);
    
    // Save locally
    // In server environment, we can save to memory, but for mock db it persists in cookies/session
    // and gets synchronized on the client side
    const cookieStore = await cookies();
    cookieStore.set("crm_session", JSON.stringify(newUser), {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    // We set a temporary cookie for client-side syncing of mock users
    cookieStore.set("new_registered_user", JSON.stringify(newUser), {
      path: "/",
      maxAge: 30, // temporary, 30 seconds
    });

    return { success: true, user: newUser };
  } catch (err) {
    return { error: "Failed to create account. Please try again." };
  }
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
