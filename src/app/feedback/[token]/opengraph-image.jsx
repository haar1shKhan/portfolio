// The link preview for a feedback link: the gnome, plus whichever of the client's name, position and company
// were filled in when the link was made. With none of them it's the same generic picture for everyone.
/* global process */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { connection } from "next/server";
import { readLink } from "../../../lib/cms/feedback";
import { hasDb } from "../../../lib/cms/db";
import { GNOME_URI } from "../../../lib/og-gnome";

export const alt = "Share your feedback";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file) => readFile(join(process.cwd(), "assets/fonts", file));
const fit = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export default async function Image({ params }) {
  await connection();
  const { token } = await params;
  const link = (hasDb() && (await readLink(token).catch(() => null))) || {};
  const name = fit((link.clientName || "").trim(), 40);
  const work = fit([link.clientRole, link.clientCompany].map((v) => (v || "").trim()).filter(Boolean).join(", "), 56);
  const personal = Boolean(name || work);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FF4D00", padding: 44, fontFamily: "Manrope", color: "#1A1A1A" }}>
        <div style={{ flex: 1, display: "flex", background: "#F5F0E8", border: "4px solid #1A1A1A", borderRadius: 34, boxShadow: "14px 14px 0 #1A1A1A", padding: "0 30px 0 64px" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 660 }}>
            <div style={{ display: "flex", fontSize: 24, letterSpacing: 5, color: "#FF4D00" }}>FEEDBACK</div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 14, fontFamily: "Bricolage", fontSize: personal ? 76 : 100, lineHeight: 1.02 }}>
              <div style={{ display: "flex" }}>How did it</div>
              <div style={{ display: "flex" }}><span style={{ color: "#FF4D00" }}>go</span>?</div>
            </div>
            {name ? <div style={{ display: "flex", marginTop: 34, fontFamily: "Bricolage", fontSize: name.length > 24 ? 38 : 48 }}>{name}</div> : null}
            {work ? <div style={{ display: "flex", marginTop: name ? 8 : 34, fontSize: 30, color: "#5A5048" }}>{work}</div> : null}
            {!personal ? <div style={{ display: "flex", marginTop: 30, fontSize: 30, color: "#5A5048" }}>A few honest words about working together.</div> : null}
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
            <img src={GNOME_URI} width={374} height={440} alt="" style={{ marginBottom: 30 }} />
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
}
