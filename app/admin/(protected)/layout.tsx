import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { logout } from "@/app/actions/admin";
import { adminDict } from "@/content/dictionaries/admin";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { LogoMark } from "@/components/layout/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import { isOwner } from "@/lib/admin-policy";

/**
 * The authorisation boundary for every admin page — and now the only one.
 * proxy.ts is gone (OpenNext cannot build a Node-runtime Proxy), so this is
 * what bounces anonymous requests, not merely what backstops them.
 */
export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy-900">
        <div className="h-0.5 gold-gradient" />
        <Container size="wide">
          <div className="flex flex-wrap items-center gap-4 py-4">
            <div className="flex items-center gap-3">
              <LogoMark className="h-10 w-12" />
              <span className="text-sm font-bold leading-tight text-white">
                {adminDict.appName}
              </span>
            </div>

            <div className="order-3 w-full sm:order-2 sm:w-auto">
              <AdminNav owner={isOwner(session)} />
            </div>

            <div className="order-2 ms-auto flex items-center gap-2 sm:order-3">
              <Link
                href="/ar"
                className="hidden rounded-lg px-3 py-2 text-xs font-semibold text-white/60 transition-colors hover:text-white sm:block"
              >
                {adminDict.nav.backToSite}
              </Link>

              <span className="hidden text-xs text-white/40 md:block" dir="ltr">
                {session.sub}
              </span>

              <form action={logout}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-white/50 hover:text-white"
                >
                  <Icon name="close" className="h-4 w-4" />
                  {adminDict.nav.logout}
                </button>
              </form>
            </div>
          </div>
        </Container>
      </header>

      <main className="flex-1 py-10">
        <Container size="wide">{children}</Container>
      </main>
    </div>
  );
}
