"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { auditChange } from "@/lib/activity";
import { normalizeUsername, validUsername, validNewPassword } from "@/lib/admin-policy";
import { hashPassword } from "@/lib/password";

export async function manageTeam(_previous: { error?: string; success?: string }, formData: FormData): Promise<{ error?: string; success?: string }> {
  const actor = await requireOwner();
  const db = await getDb();
  const operation = String(formData.get("operation") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!["create", "reset", "access"].includes(operation)) return { error: "طلب غير صالح." };
  if (operation !== "access" && !validNewPassword(password)) return { error: "استخدم كلمة مرور من 15 إلى 128 حرفاً." };

  try {
    if (operation === "create") {
      const username = normalizeUsername(String(formData.get("username") ?? ""));
      if (!validUsername(username)) return { error: "اسم المستخدم: 3–40 حرفاً إنجليزياً أو رقماً، ويمكن استخدام . أو _ أو -." };
      if (await db.adminUser.findUnique({ where: { username } })) return { error: "اسم المستخدم موجود بالفعل." };
      const passwordHash = hashPassword(password);
      await auditChange(actor, "USER_CREATE", undefined, undefined,
        () => db.adminUser.create({ data: { username, passwordHash, role: "EDITOR" },
          select: { id: true, username: true, role: true, enabled: true } }), async user => user);
    } else {
      const id = String(formData.get("id") ?? "");
      const user = await db.adminUser.findUnique({ where: { id }, select: { id: true, username: true, role: true, enabled: true } });
      // Never allow this endpoint to disable/reset the owner or promote anyone.
      if (!user || user.role !== "EDITOR" || user.id === actor.id) return { error: "لا يمكن تعديل هذا الحساب من هنا." };
      const enabled = String(formData.get("enabled")) === "true";
      await auditChange(actor, operation === "reset" ? "USER_PASSWORD" : "USER_ACCESS", id, user,
        () => db.adminUser.update({ where: { id }, data: {
          ...(operation === "reset" ? { passwordHash: hashPassword(password) } : { enabled }),
          sessionVersion: { increment: 1 },
        }, select: { id: true, username: true, role: true, enabled: true } }), async result => result);
    }
  } catch {
    // Do not expose Prisma errors (which can contain credentials) to the client.
    return { error: "تعذر إتمام العملية. حدّث الصفحة وراجع سجل النشاط قبل المحاولة مجدداً." };
  }
  revalidatePath("/admin/team");
  return { success: "تم حفظ التغيير." };
}
