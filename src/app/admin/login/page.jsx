import { redirect } from "next/navigation";
import LoginForm from "../../../component/admin/LoginForm";
import { isAdmin, authConfigured } from "../../../lib/cms/auth";

export default async function LoginPage({ searchParams }) {
  if (await isAdmin()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <div className="adm-login">
      <div className="adm-card adm-login-card">
        <img src="/logo/hk-sticker-light.png" alt="" width="760" height="620" />
        <h1>Welcome <em>back</em>.</h1>
        <p>Sign in to edit your website.</p>
        {authConfigured() ? <LoginForm next={typeof next === "string" ? next : ""} /> : (
          <div className="adm-notice adm-notice--warn"><div>
            <b>Login isn't set up yet.</b>
            Run <code>npm run admin:password -- &quot;your password&quot;</code> and add the two lines it prints to <code>.env.local</code> (and to Vercel), then restart. See ADMIN.md.
          </div></div>
        )}
      </div>
    </div>
  );
}
