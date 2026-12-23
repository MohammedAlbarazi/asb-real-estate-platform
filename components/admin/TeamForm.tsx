"use client";

import { useActionState } from "react";
import { manageTeam } from "@/app/actions/team";

export function TeamForm({ operation, id, enabled }: {
  operation: "create" | "reset" | "access"; id?: string; enabled?: boolean;
}) {
  const [state, action, pending] = useActionState(manageTeam, {});
  const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-gold-500";
  return <form action={action} className="space-y-3">
    <input type="hidden" name="operation" value={operation} />
    {id && <input type="hidden" name="id" value={id} />}
    {operation === "access" ? <input type="hidden" name="enabled" value={String(!enabled)} /> : <>
      {operation === "create" && <label className="block text-sm font-semibold">اسم المستخدم
        <input name="username" aria-label="اسم المستخدم" dir="ltr" autoComplete="off" required minLength={3} maxLength={40} pattern="[a-zA-Z0-9][a-zA-Z0-9._\-]{2,39}" className={input} />
      </label>}
      <label className="block text-sm font-semibold">{operation === "reset" ? "كلمة المرور الجديدة" : "كلمة المرور"}
        <input name="password" type="password" dir="ltr" autoComplete="new-password" required minLength={15} maxLength={128} className={input} />
      </label>
      <p className="text-xs text-muted">15 حرفاً على الأقل. شاركها مع صاحب الحساب عبر وسيلة خاصة.</p>
    </>}
    <button disabled={pending} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
      {pending ? "جارٍ الحفظ…" : operation === "create" ? "إنشاء حساب محرر" : operation === "reset" ? "تغيير كلمة المرور وإلغاء الجلسات" : enabled ? "إيقاف الوصول" : "إعادة تفعيل الحساب"}
    </button>
    <div aria-live="polite">{state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="text-sm text-green-700">{state.success}</p>}</div>
  </form>;
}
