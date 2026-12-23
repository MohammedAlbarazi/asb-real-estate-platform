import Link from "next/link";
import { notFound } from "next/navigation";
import { adminDict } from "@/content/dictionaries/admin";
import { getForAdmin } from "@/lib/properties";
import { deleteProperty } from "@/app/actions/properties";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PropertyEditor } from "@/components/admin/PropertyEditor";
import { PropertyImages } from "@/components/admin/PropertyImages";
import { Icon } from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

const t = adminDict.properties;

export default async function AdminPropertyEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getForAdmin(id);
  if (!property) notFound();

  return (
    <div>
      <Link
        href="/admin/properties"
        className="inline-flex items-center gap-2 text-sm font-semibold text-sea-700 hover:text-sea-600"
      >
        <Icon name="arrow" className="h-4 w-4 -scale-x-100" />
        {t.form.back}
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-900">{t.form.heading}</h1>

        <form action={deleteProperty}>
          <input type="hidden" name="id" value={property.id} />
          <ConfirmButton
            message={t.removeConfirm}
            className="inline-flex h-10 items-center rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
          >
            {t.remove}
          </ConfirmButton>
        </form>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="rounded-card border border-line bg-white p-6 shadow-soft">
          <PropertyEditor property={property} />
        </div>

        <aside className="rounded-card border border-line bg-white p-5 shadow-soft">
          <PropertyImages propertyId={property.id} images={property.images} />
        </aside>
      </div>
    </div>
  );
}
