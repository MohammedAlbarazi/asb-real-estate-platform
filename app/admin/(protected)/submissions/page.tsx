import { getDb } from "@/lib/db";
import { adminDict } from "@/content/dictionaries/admin";
import { toSubmissionView } from "@/lib/admin-records";
import { RecordList } from "@/components/admin/RecordList";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionsPage() {
  const db = await getDb();
  const rows = await db.sellerSubmission.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      files: {
        select: { id: true, originalName: true, sizeBytes: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">
        {adminDict.submissions.title}
      </h1>
      <p className="mt-2 text-sm text-muted">{adminDict.submissions.subtitle}</p>

      <div className="mt-8">
        <RecordList
          records={rows.map(toSubmissionView)}
          emptyLabel={adminDict.submissions.empty}
        />
      </div>
    </div>
  );
}
