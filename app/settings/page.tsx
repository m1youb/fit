import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LogOut } from "lucide-react";
import { signOut } from "@/app/actions";
import { ConfigMissing } from "@/components/config-missing";
import { ProfileForm } from "@/components/profile-form";
import { isAllowedEmail, isSupabaseConfigured } from "@/lib/config";
import { getProfile } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  if (!isSupabaseConfigured()) {
    return <ConfigMissing />;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user || !isAllowedEmail(data.user.email)) {
    redirect("/login");
  }

  const profile = await getProfile(data.user.id);

  if (!profile) {
    redirect("/onboarding");
  }

  return (
    <main className="shell">
      <div className="app-frame">
        <header className="topbar">
          <Link className="icon-link" href="/" title="Back">
            <ArrowLeft size={19} />
          </Link>
          <form action={signOut}>
            <button className="button secondary" type="submit">
              <LogOut size={18} /> Sign out
            </button>
          </form>
        </header>
        <section className="panel">
          <div className="brand" style={{ marginBottom: 18 }}>
            <strong>Settings</strong>
            <span>Update your profile. Existing historical days keep their saved targets.</span>
          </div>
          <ProfileForm mode="settings" profile={profile} />
        </section>
      </div>
    </main>
  );
}
