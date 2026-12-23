import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { adminDict } from "@/content/dictionaries/admin";
import { LoginForm } from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/layout/Logo";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  // proxy.ts used to bounce signed-in users off the login form; with it gone,
  // the page does it itself.
  if (await requireSession()) redirect("/admin");

  // Nothing populates `next` automatically any more — the protected layout
  // redirects here without it. Still honoured when present, and still passed
  // through safeNext() in the login action before any redirect happens.
  const { next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-900 px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="h-16 w-18" />
          <h1 className="mt-5 text-lg font-bold text-white">
            {adminDict.appName}
          </h1>
          <p className="mt-1 text-xs text-white/50">{adminDict.brand}</p>
        </div>

        <div className="rounded-card bg-white p-8 shadow-lift">
          <h2 className="text-xl font-bold text-navy-900">
            {adminDict.login.title}
          </h2>
          <p className="mt-2 text-sm text-muted">{adminDict.login.subtitle}</p>

          <LoginForm next={next ?? "/admin"} />
        </div>
      </div>
    </main>
  );
}
