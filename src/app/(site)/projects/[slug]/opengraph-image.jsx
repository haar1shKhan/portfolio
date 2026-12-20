/* global process, Buffer */
// The link preview for a project: its screenshot, with my name and contact details underneath.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { getContent } from "../../../../lib/cms/content";
import { original } from "../../../../lib/img";

export const alt = "Project preview by Mohammed Haarish Khan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const SHOT = { width: 1112, height: 424 };
const font = (file) => readFile(join(process.cwd(), "assets/fonts", file));

// Screenshots come from /public or from uploads (any format); the picture generator needs a small JPEG.
async function screenshot(src, siteUrl) {
  if (!src) return null;
  try {
    let bytes = src.startsWith("/") ? await readFile(join(process.cwd(), "public", src)).catch(() => null) : null;
    if (!bytes) {
      const res = await fetch(new URL(src, siteUrl));
      if (!res.ok) return null;
      bytes = Buffer.from(await res.arrayBuffer());
    }
    const jpeg = await sharp(bytes).resize({ ...SHOT, fit: "cover", position: "top" }).flatten({ background: "#FFFFFF" }).jpeg({ quality: 88 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch (e) {
    console.error(e);
    return null;
  }
}

// 971569021105 → +971 56 902 1105
const phone = (n) => String(n || "").replace(/\D/g, "").replace(/^(971)(\d{2})(\d{3})(\d{4})$/, "$1 $2 $3 $4").replace(/^(?=\d)/, "+");

export default async function Image({ params }) {
  const { slug } = await params;
  const content = await getContent();
  const project = content.getProject(slug);
  const { site } = content.settings;
  const shot = await screenshot(original(project?.seo?.image || project?.image), site.url);
  const title = project?.title || "Projects";

  const picture = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#FF4D00", padding: "30px 36px 0", fontFamily: "Manrope", color: "#1A1A1A" }}>
        <div style={{ display: "flex", width: SHOT.width + 16, height: SHOT.height + 16, border: "4px solid #1A1A1A", borderRadius: 24, background: "#F5F0E8", padding: 4, boxShadow: "8px 8px 0 #1A1A1A" }}>
          {shot
            ? <img src={shot} width={SHOT.width} height={SHOT.height} alt="" style={{ borderRadius: 16 }} />
            : <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "center", fontFamily: "Bricolage", fontSize: 72 }}>{title}</div>}
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 8px 0", color: "#FFFFFF" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 44, lineHeight: 1.1, color: "#1A1A1A" }}>Mohammed Haarish Khan</div>
            <div style={{ display: "flex", fontSize: 24 }}>Creative Developer · Dubai, UAE</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 36, lineHeight: 1.2 }}>{phone(site.whatsapp)}</div>
            <div style={{ display: "flex", fontSize: 24 }}>{site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: await font("Bricolage-ExtraBold.ttf"), weight: 800 },
        { name: "Manrope", data: await font("Manrope-SemiBold.ttf"), weight: 600 },
      ],
    },
  );

  // JPEG keeps the file small enough for chat apps to show the large preview.
  const jpeg = await sharp(Buffer.from(await picture.arrayBuffer())).jpeg({ quality: 86 }).toBuffer();
  return new Response(jpeg, { headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600" } });
}
