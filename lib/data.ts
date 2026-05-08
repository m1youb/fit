import { profileSnapshot } from "@/lib/calories";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DailyTarget, FoodEntry, Profile, SavedFood } from "@/lib/types";

export async function getProfile(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  return data;
}

export async function getDayData(userId: string, date: string, profile: Profile) {
  const supabase = await createSupabaseServerClient();
  const [target, entries, savedFoods] = await Promise.all([
    getOrCreateDailyTarget(userId, date, profile),
    supabase
      .from("food_entries")
      .select("*")
      .eq("user_id", userId)
      .eq("entry_date", date)
      .order("created_at", { ascending: true }),
    supabase
      .from("saved_foods")
      .select("*")
      .eq("user_id", userId)
      .order("last_used_at", { ascending: false })
      .limit(60)
  ]);

  return {
    target,
    entries: (entries.data ?? []) as FoodEntry[],
    savedFoods: (savedFoods.data ?? []) as SavedFood[]
  };
}

export async function getOrCreateDailyTarget(userId: string, date: string, profile: Profile) {
  const supabase = await createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("daily_targets")
    .select("*")
    .eq("user_id", userId)
    .eq("target_date", date)
    .maybeSingle();

  if (existing) {
    return existing as DailyTarget;
  }

  const insert = {
    user_id: userId,
    target_date: date,
    calorie_target: profile.current_calorie_target,
    source_profile_snapshot: profileSnapshot(profile)
  };

  const { data, error } = await supabase.from("daily_targets").insert(insert).select("*").single();

  if (!error && data) {
    return data as DailyTarget;
  }

  const { data: racedTarget } = await supabase
    .from("daily_targets")
    .select("*")
    .eq("user_id", userId)
    .eq("target_date", date)
    .single();

  return racedTarget as DailyTarget;
}
