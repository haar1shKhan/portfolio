import { handleUpload } from "@vercel/blob/client";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { isAdmin } from "../../../../lib/cms/auth";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX = 15 * 1024 * 1024;
const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const localEnabled = () => !blobEnabled() && process.env.NODE_ENV === "development";

// Tells the image field how uploads work here: Vercel Blob, the local public/uploads folder (dev only), or not at all.
export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "Not signed in" }, { status: 401 });
  return Response.json({ mode: blobEnabled() ? "blob" : localEnabled() ? "local" : "none" });
}

export async function POST(request) {
  // Local development without Blob: the file is posted directly and saved under public/uploads.
  if (localEnabled()) {
    if (!(await isAdmin())) return Response.json({ error: "Not signed in" }, { status: 401 });
    const form = await request.formData();
    const file = form.get("file");
    if (!file || !TYPES.includes(file.type) || file.size > MAX) return Response.json({ error: "Use a JPG, PNG, WebP, GIF or AVIF image under 15 MB." }, { status: 400 });
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    const base = path.parse(file.name).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "image";
    const name = `${base}-${Date.now().toString(36)}.${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    return Response.json({ url: `/uploads/${name}` });
  }
  if (!blobEnabled()) return Response.json({ error: "Image uploads need Vercel Blob (BLOB_READ_WRITE_TOKEN). You can paste an image URL instead." }, { status: 501 });

  // Vercel Blob client upload: the browser sends the file straight to Blob storage with a short-lived token from here.
  const body = await request.json();
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error("Not signed in");
        if (!pathname.startsWith("cms/")) throw new Error("Bad path");
        return { allowedContentTypes: TYPES, maximumSizeInBytes: MAX, addRandomSuffix: true };
      },
    });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
