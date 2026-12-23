import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { TeamForm } from "@/components/admin/TeamForm";
import { ActivityDetails } from "@/components/admin/ActivityDetails";

export const dynamic = "force-dynamic";
const actions: Record<string, string> = {
  LOGIN: "تسجيل الدخول", LOGOUT: "تسجيل الخروج", USER_CREATE: "إنشاء حساب",
  USER_PASSWORD: "تغيير كلمة مرور", USER_ACCESS: "تغيير الوصول",
  PROPERTY_CREATE: "إنشاء عقار", PROPERTY_UPDATE: "تعديل عقار", PROPERTY_PUBLISH: "تغيير نشر عقار",
  PROPERTY_HIGHLIGHT: "تغيير عقارات الصفحة الرئيسية", PROPERTY_DELETE: "حذف عقار", PROPERTY_MOVE: "ترتيب العقارات",
  IMAGE_ADD: "إضافة صور", IMAGE_DELETE: "حذف صورة", IMAGE_MOVE: "ترتيب الصور",
  INQUIRY_STATUS: "تغيير حالة طلب شراء", SUBMISSION_STATUS: "تغيير حالة عرض بيع", FILE_DOWNLOAD: "تقديم ملف للتحميل",
};
const outcomes: Record<string, string> = { STARTED: "بدأت العملية — لم يُسجل اكتمالها", COMPLETED: "اكتملت", FAILED: "فشلت", REJECTED: "لم تُقبل", SERVED: "تم تقديم الملف" };

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ page?: string; actor?: string }> }) {
  await requireOwner(); // Check before fetching or serializing ANY team/activity data.
  const db = await getDb();
  const params = await searchParams;
  const actor = typeof params.actor === "string" ? params.actor.slice(0, 100) : "";
  const where = { ...(actor ? { actorId: actor } : {}), OR: [
    { outcome: "STARTED" }, { action: "LOGIN", outcome: "FAILED" }, { outcome: "SERVED" },
  ] };
  const count = await db.adminActivity.count({ where });
  const pages = Math.max(1, Math.ceil(count / 20));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1));
  const users = await db.adminUser.findMany({ orderBy: { createdAt: "asc" },
    select: { id: true, username: true, role: true, enabled: true } });
  const entries = await db.adminActivity.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 20, skip: (page - 1) * 20 });
  const results = await db.adminActivity.findMany({ where: { operationId: { in: entries.filter(e => e.outcome === "STARTED").map(e => e.operationId) }, outcome: { not: "STARTED" } } });
  const href = (next: number) => `/admin/team?page=${next}${actor ? `&actor=${encodeURIComponent(actor)}` : ""}`;
  return <div className="space-y-8">
    <header><h1 className="text-2xl font-bold text-navy-900">الفريق والنشاط</h1>
      <p className="mt-2 text-sm text-muted">هذه الصفحة متاحة للمالك فقط. حسابات الفريق تدير العقارات والطلبات دون الوصول إلى هذه الصفحة.</p></header>
    <section className="rounded-card border border-line bg-white p-5 sm:p-7">
      <h2 className="mb-4 text-lg font-bold">إضافة عضو للفريق</h2><div className="max-w-md"><TeamForm operation="create" /></div>
    </section>
    <section><h2 className="mb-4 text-lg font-bold">حسابات الفريق</h2>
      <div className="grid gap-4 md:grid-cols-2">{users.map(user => <article key={user.id} className="rounded-card border border-line bg-white p-5">
        <h3 className="font-bold" dir="ltr">{user.username}</h3>
        <p className="mb-4 text-sm text-muted">{user.role === "OWNER" ? "المالك" : "محرر"} · {user.enabled ? "نشط" : "موقوف"}</p>
        {user.role === "EDITOR" && <div className="space-y-4"><TeamForm operation="access" id={user.id} enabled={user.enabled} />
          <details><summary className="cursor-pointer text-sm font-semibold">إعادة تعيين كلمة المرور</summary><div className="mt-3"><TeamForm operation="reset" id={user.id} /></div></details></div>}
      </article>)}</div>
      <p className="mt-3 text-xs text-muted">إيقاف الحساب أو تغيير كلمة مروره يلغي جلساته السابقة. يحتفظ سجل النشاط بهويته.</p>
    </section>
    <section><h2 className="mb-4 text-lg font-bold">سجل النشاط</h2>
      <form className="mb-4 flex flex-wrap items-end gap-3"><label className="text-sm">تصفية حسب المستخدم
        <select name="actor" defaultValue={actor} className="ms-3 rounded-lg border border-line bg-white p-2"><option value="">الجميع</option>
          {users.map(user => <option key={user.id} value={user.id}>{user.username}</option>)}</select></label>
        <button className="rounded-lg bg-navy-900 px-4 py-2 text-sm text-white">تصفية</button>
      </form>
      <p className="mb-4 text-xs text-muted">الأوقات بتوقيت الرياض. يبدأ التسجيل بعد تفعيل هذه الميزة؛ لا يشمل التغييرات السابقة.</p>
      <div className="space-y-3">{entries.map(entry => {
        const result = entry.outcome === "STARTED" ? results.find(r => r.operationId === entry.operationId) ?? entry : entry;
        return <article key={entry.id} className="rounded-card border border-line bg-white p-5">
          <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold"><bdi>{entry.actorUsername}</bdi> · {actions[entry.action] ?? entry.action}</h3>
            <time className="text-xs text-muted" dateTime={entry.createdAt.toISOString()}>{entry.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Riyadh" })}</time></div>
          <p className="mt-1 text-sm text-muted">{outcomes[result.outcome] ?? result.outcome}{entry.targetId && <> · <bdi>{entry.targetId}</bdi></>}</p>
          {result.outcome !== "STARTED" && <ActivityDetails details={result.details} />}
        </article>;
      })}{!entries.length && <p className="rounded-card bg-white p-6 text-muted">لا توجد أحداث مسجلة بعد.</p>}</div>
      <nav aria-label="صفحات سجل النشاط" className="mt-5 flex items-center gap-4 text-sm">
        {page > 1 && <Link href={href(page - 1)}>السابق</Link>}<span>{page} / {pages}</span>{page < pages && <Link href={href(page + 1)}>التالي</Link>}
      </nav>
    </section>
  </div>;
}
