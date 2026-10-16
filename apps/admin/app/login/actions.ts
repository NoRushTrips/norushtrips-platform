"use server";

import { redirect } from "next/navigation";
import { staffDb } from "@/lib/supabase";

export type SignInState = { error?: string; email?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const supabase = await staffDb();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // One message for every failure, so the form does not reveal which accounts exist.
  if (error) return { error: "That email and password combination did not work.", email };

  redirect("/");
}

export async function signOut() {
  const supabase = await staffDb();
  await supabase.auth.signOut();
  redirect("/login");
}
