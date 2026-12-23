const labels: Record<string, string> = {
  property: "العقار", ordering: "الترتيب", id: "المعرّف", username: "اسم المستخدم",
  role: "الصلاحية", enabled: "الوصول", title: "العنوان", description: "الوصف",
  location: "الموقع", propertyType: "نوع العقار", city: "المدينة", areaSqm: "المساحة",
  priceAmount: "السعر", priceUnit: "وحدة السعر", published: "النشر", sortOrder: "الترتيب",
  highlightOrder: "موضع الصفحة الرئيسية", featured: "مميز", images: "الصور", status: "الحالة",
  slug: "رابط العقار", source: "مصدر الصورة", attemptedUsername: "اسم المستخدم المُدخل",
};

function flatten(value: unknown, prefix = ""): Record<string, string> {
  if (value === null || value === undefined) return {};
  if (typeof value !== "object") return { [prefix]: String(value) };
  return Object.fromEntries(Object.entries(value).flatMap(([key, entry]) => {
    if (["createdAt", "updatedAt"].includes(key)) return [];
    const name = `${prefix ? `${prefix} / ` : ""}${labels[key] ?? key}`;
    if (entry && typeof entry === "object") return Object.entries(flatten(entry, name));
    return [[name, entry === null ? "—" : entry === true ? "نعم" : entry === false ? "لا" : String(entry)]];
  }));
}

export function ActivityDetails({ details }: { details: string | null }) {
  if (!details) return null;
  let data;
  try { data = JSON.parse(details); } catch { return null; }
  const before = flatten(data.before);
  const after = flatten(data.after ?? (data.attemptedUsername ? data : undefined));
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(key => before[key] !== after[key]);
  if (!keys.length) return <p className="mt-2 text-xs text-muted">لا توجد تغييرات في البيانات المسجلة.</p>;
  return <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold text-navy-900">عرض التفاصيل</summary>
    <dl className="mt-2 space-y-2">{keys.map(key => <div key={key} className="rounded-lg bg-tint p-3">
      <dt className="font-semibold">{key}</dt><dd className="break-words whitespace-pre-wrap text-muted">
        {before[key] && <>قبل: {before[key]}<br /></>}بعد: {after[key] ?? "—"}
      </dd>
    </div>)}</dl>
  </details>;
}
