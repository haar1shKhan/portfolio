import { redirect } from "next/navigation";
import Sidebar from "../../../component/admin/Sidebar";
import { isAdmin } from "../../../lib/cms/auth";

export default async function PanelLayout({ children }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="adm-shell">
      <Sidebar />
      <main className="adm-main">{children}</main>
    </div>
  );
}
