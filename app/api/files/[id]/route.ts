import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { readUpload } from "@/lib/storage";
import { recordActivity } from "@/lib/activity";

/**
 * The only way an uploaded file can be read. The R2 bucket has public access
 * disabled, so without a valid admin session there is no path to the bytes.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = await getDb();
  const file = await db.uploadedFile.findUnique({ where: { id } });

  if (!file) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let object: Awaited<ReturnType<typeof readUpload>>;
  try {
    object = await readUpload(file.storedName);
  } catch (error) {
    console.error("[files] read failed", error);
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // A row pointing at bytes that aren't there is indistinguishable, to the
  // client, from a bad id — deliberately.
  if (!object) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // RFC 5987 encoding so Arabic filenames survive the header.
  const encodedName = encodeURIComponent(file.originalName);
  // Records that the response was served, not proof the client saved the file.
  await recordActivity(session, "FILE_DOWNLOAD", "SERVED", id);

  // The body is streamed from R2 straight to the client; the bytes never
  // accumulate in the isolate, so file size is decoupled from the memory limit.
  return new NextResponse(object.body, {
    headers: {
      // Comes from our own record, whose type was set by content sniffing at
      // upload time rather than by anything the client claimed.
      "Content-Type": file.mimeType,
      "Content-Length": String(object.size),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodedName}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
