import type { ActivityLevel, Profile, Sex } from "@/lib/types";

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9
};

export const activityLabels: Record<ActivityLevel, string> = {
  sedentary: "Mostly seated",
  light: "Light exercise",
  moderate: "Moderate exercise",
  active: "Active most days",
  very_active: "Very active"
};

export function calculateCalorieTarget(input: {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
}) {
  const sexAdjustment = input.sex === "male" ? 5 : -161;
  const bmr = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + sexAdjustment;
  const maintenance = bmr * ACTIVITY_FACTORS[input.activityLevel];
  const deficit = Math.min(500, Math.max(250, maintenance * 0.2));
  const floor = input.sex === "male" ? 1500 : 1200;

  return Math.round(Math.max(floor, maintenance - deficit));
}

export function profileSnapshot(profile: Profile) {
  return {
    height_cm: profile.height_cm,
    weight_kg: profile.weight_kg,
    age: profile.age,
    sex: profile.sex,
    activity_level: profile.activity_level,
    goal: profile.goal,
    calorie_target: profile.current_calorie_target
  };
}
