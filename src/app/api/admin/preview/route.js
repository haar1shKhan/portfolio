import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "../../../../lib/cms/auth";
import { isLocalPath } from "../../../../lib/cms/validate";

// /api/admin/preview?path=/about turns on draft mode (drafts visible, no cache) and opens the page.
// /api/admin/preview?exit=1&path=/about turns it off again.
export async function GET(request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get("path") || "/";
  const target = isLocalPath(raw) ? raw : "/";
  const dm = await draftMode();
  if (url.searchParams.get("exit")) {
    dm.disable();
    redirect(target);
  }
  if (!(await isAdmin())) redirect(`/admin/login?next=${encodeURIComponent("/admin")}`);
  dm.enable();
  redirect(target);
}
