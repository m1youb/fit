"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { calculateCalorieTarget } from "@/lib/calories";
import { isAllowedEmail } from "@/lib/config";
import { clampToToday } from "@/lib/dates";
import { getOrCreateDailyTarget, getProfile } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActivityLevel, Sex } from "@/lib/types";

export type ActionState = {
  message: string;
};

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function numberValue(formData: FormData, key: string) {
  return Number(value(formData, key));
}

function normalizeFoodName(name: string) {
  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

async function getSignedInUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user || !isAllowedEmail(data.user.email)) {
    redirect("/login");
  }

  return { supabase, user: data.user };
}

export async function signIn(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = value(formData, "email").toLowerCase();
  const password = value(formData, "password");

  if (!isAllowedEmail(email)) {
    return { message: "This app is private. Use the allowlisted email." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { message: error.message };
  }

  redirect("/");
}

export async function signUp(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = value(formData, "email").toLowerCase();
  const password = value(formData, "password");

  if (!isAllowedEmail(email)) {
    return { message: "This app is private. Use the allowlisted email." };
  }

  if (password.length < 8) {
    return { message: "Use at least 8 characters for the password." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { message: error.message };
  }

  return { message: "Account created. Sign in, or check your email if confirmation is enabled." };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}

function profileInput(formData: FormData) {
  const age = numberValue(formData, "age");
  const heightCm = numberValue(formData, "height_cm");
  const weightKg = numberValue(formData, "weight_kg");
  const sex = value(formData, "sex") as Sex;
  const activityLevel = value(formData, "activity_level") as ActivityLevel;

  if (!["female", "male"].includes(sex)) {
    throw new Error("Choose a sex.");
  }

  if (!["sedentary", "light", "moderate", "active", "very_active"].includes(activityLevel)) {
    throw new Error("Choose an activity level.");
  }

  if (age < 13 || age > 100 || heightCm < 100 || heightCm > 240 || weightKg < 30 || weightKg > 300) {
    throw new Error("Enter realistic age, height, and weight values.");
  }

  return { age, heightCm, weightKg, sex, activityLevel };
}

export async function saveProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await getSignedInUser();

  try {
    const input = profileInput(formData);
    const current_calorie_target = calculateCalorieTarget(input);

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email ?? "",
      age: input.age,
      height_cm: input.heightCm,
      weight_kg: input.weightKg,
      sex: input.sex,
      activity_level: input.activityLevel,
      goal: "fat_loss",
      current_calorie_target,
      updated_at: new Date().toISOString()
    });

    if (error) {
      return { message: error.message };
    }
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not save profile." };
  }

  revalidatePath("/");
  redirect("/");
}

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await getSignedInUser();

  try {
    const input = profileInput(formData);
    const current_calorie_target = calculateCalorieTarget(input);

    const { error } = await supabase
      .from("profiles")
      .update({
        age: input.age,
        height_cm: input.heightCm,
        weight_kg: input.weightKg,
        sex: input.sex,
        activity_level: input.activityLevel,
        current_calorie_target,
        updated_at: new Date().toISOString()
      })
      .eq("id", user.id);

    if (error) {
      return { message: error.message };
    }
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not update profile." };
  }

  revalidatePath("/");
  revalidatePath("/settings");
  return { message: "Profile updated. Future days will use the new target." };
}

export async function addFoodEntry(formData: FormData) {
  const { supabase, user } = await getSignedInUser();
  const entryDate = clampToToday(value(formData, "entry_date"));
  const foodName = value(formData, "food_name").replace(/\s+/g, " ");
  const calories = Math.round(numberValue(formData, "calories"));
  const profile = await getProfile(user.id);

  if (!profile) {
    redirect("/onboarding");
  }

  if (!foodName || calories < 0 || calories > 10000) {
    redirect(`/?date=${entryDate}`);
  }

  await getOrCreateDailyTarget(user.id, entryDate, profile);

  const normalizedName = normalizeFoodName(foodName);
  const { data: savedFood } = await supabase
    .from("saved_foods")
    .upsert(
      {
        user_id: user.id,
        name: foodName,
        normalized_name: normalizedName,
        calories,
        last_used_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id,normalized_name" }
    )
    .select("id")
    .single();

  await supabase.from("food_entries").insert({
    user_id: user.id,
    entry_date: entryDate,
    food_name: foodName,
    calories,
    saved_food_id: savedFood?.id ?? null
  });

  revalidatePath("/");
  redirect(`/?date=${entryDate}`);
}

export async function updateFoodEntry(formData: FormData) {
  const { supabase, user } = await getSignedInUser();
  const id = value(formData, "id");
  const entryDate = clampToToday(value(formData, "entry_date"));
  const foodName = value(formData, "food_name").replace(/\s+/g, " ");
  const calories = Math.round(numberValue(formData, "calories"));

  if (!id || !foodName || calories < 0 || calories > 10000) {
    redirect(`/?date=${entryDate}`);
  }

  const normalizedName = normalizeFoodName(foodName);
  const { data: savedFood } = await supabase
    .from("saved_foods")
    .upsert(
      {
        user_id: user.id,
        name: foodName,
        normalized_name: normalizedName,
        calories,
        last_used_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id,normalized_name" }
    )
    .select("id")
    .single();

  await supabase
    .from("food_entries")
    .update({
      food_name: foodName,
      calories,
      saved_food_id: savedFood?.id ?? null,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/");
  redirect(`/?date=${entryDate}`);
}

export async function deleteFoodEntry(formData: FormData) {
  const { supabase, user } = await getSignedInUser();
  const id = value(formData, "id");
  const entryDate = clampToToday(value(formData, "entry_date"));

  if (id) {
    await supabase.from("food_entries").delete().eq("id", id).eq("user_id", user.id);
  }

  revalidatePath("/");
  redirect(`/?date=${entryDate}`);
}
