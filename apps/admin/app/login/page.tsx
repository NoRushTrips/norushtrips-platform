import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Heading, Logo, Text } from "@norush/ui";
import { currentStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { signOut } from "./actions";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentStaff()) redirect("/");
  // Signed in, but not an active staff member.
  const {
    data: { user },
  } = await (await staffDb()).auth.getUser();

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5">
      <div className="flex w-full max-w-sm flex-col gap-8 rounded-card border border-cloud bg-white p-8">
        <div className="flex flex-col gap-5">
          <Logo />
          <div className="flex flex-col gap-1">
            <Heading size="h3" as="h1">
              Admin sign in
            </Heading>
            <Text size="meta">For NoRush staff. Accounts are created by an administrator.</Text>
          </div>
        </div>
        {user ? (
          <div className="flex flex-col gap-4">
            <p role="alert" className="text-body text-terracotta-deep">
              {user.email} does not have access to the NoRush admin.
            </p>
            <form action={signOut}>
              <button type="submit" className="text-small text-dusk underline hover:text-ink">
                Sign out
              </button>
            </form>
          </div>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
