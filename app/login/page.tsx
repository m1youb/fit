import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { ConfigMissing } from "@/components/config-missing";
import { isAllowedEmail, isSupabaseConfigured } from "@/lib/config";
import { getProfile } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!isSupabaseConfigured()) {
    return <ConfigMissing />;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (data.user && isAllowedEmail(data.user.email)) {
    const profile = await getProfile(data.user.id);
    redirect(profile ? "/" : "/onboarding");
  }

  return <AuthForm />;
}
