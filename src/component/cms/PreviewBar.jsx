"use client";
import { usePathname } from "next/navigation";

// Shown only while the admin's preview (Next.js draft mode) is on: drafts are visible and nothing is cached.
export default function PreviewBar() {
  const path = usePathname();
  return (
    <div style={{ position: "fixed", left: "50%", bottom: 18, transform: "translateX(-50%)", zIndex: 99999, display: "flex", gap: 12, alignItems: "center",
      background: "#1A1A1A", color: "#F5F0E8", border: "2px solid #1A1A1A", boxShadow: "3px 3px 0 #FF4D00", borderRadius: 999, padding: "8px 8px 8px 18px",
      font: "600 14px/1 var(--font-body), system-ui, sans-serif" }}>
      <span><span style={{ color: "#FF4D00" }}>●</span> Preview: drafts are visible</span>
      <a href={`/api/admin/preview?exit=1&path=${encodeURIComponent(path)}`} style={{ background: "#FF4D00", color: "#1A1A1A", borderRadius: 999, padding: "8px 14px", textDecoration: "none" }}>Exit preview</a>
    </div>
  );
}
