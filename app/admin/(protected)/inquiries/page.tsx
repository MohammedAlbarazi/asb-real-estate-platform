import { getDb } from "@/lib/db";
import { adminDict } from "@/content/dictionaries/admin";
import { toInquiryView } from "@/lib/admin-records";
import { RecordList } from "@/components/admin/RecordList";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  const db = await getDb();
  const rows = await db.buyerInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">
        {adminDict.inquiries.title}
      </h1>
      <p className="mt-2 text-sm text-muted">{adminDict.inquiries.subtitle}</p>

      <div className="mt-8">
        <RecordList
          records={rows.map(toInquiryView)}
          emptyLabel={adminDict.inquiries.empty}
        />
      </div>
    </div>
  );
}
