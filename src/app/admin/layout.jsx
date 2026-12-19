import "../../styles/admin.css";

export const metadata = { title: { absolute: "Studio · Haarish Khan" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return <div className="adm">{children}</div>;
}
