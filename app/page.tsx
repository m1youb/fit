import { redirect } from "next/navigation";
import { DayTracker } from "@/components/day-tracker";
import { ConfigMissing } from "@/components/config-missing";
import { isAllowedEmail, isSupabaseConfigured } from "@/lib/config";
import { clampToToday } from "@/lib/dates";
import { getDayData, getProfile } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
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

  const params = await searchParams;
  const date = clampToToday(params.date);
  const { entries, savedFoods, target } = await getDayData(data.user.id, date, profile);

  return <DayTracker date={date} entries={entries} profile={profile} savedFoods={savedFoods} target={target} />;
}
