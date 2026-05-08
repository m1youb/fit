import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { ConfigMissing } from "@/components/config-missing";
import { isAllowedEmail, isSupabaseConfigured } from "@/lib/config";
import { getProfile } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  if (!isSupabaseConfigured()) {
    return <ConfigMissing />;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user || !isAllowedEmail(data.user.email)) {
    redirect("/login");
  }

  const profile = await getProfile(data.user.id);

  if (profile) {
    redirect("/");
  }

  return (
    <main className="shell">
      <div className="app-frame">
        <section className="panel">
          <div className="brand" style={{ marginBottom: 18 }}>
            <strong>Set your daily target</strong>
            <span>Metric inputs, fat-loss goal, editable later in settings.</span>
          </div>
          <ProfileForm mode="onboarding" />
        </section>
      </div>
    </main>
  );
}
