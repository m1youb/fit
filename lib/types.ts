export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Sex = "female" | "male";
export type Goal = "fat_loss";

export type Profile = {
  id: string;
  email: string;
  height_cm: number;
  weight_kg: number;
  age: number;
  sex: Sex;
  activity_level: ActivityLevel;
  goal: Goal;
  current_calorie_target: number;
  created_at: string;
  updated_at: string;
};

export type SavedFood = {
  id: string;
  user_id: string;
  name: string;
  normalized_name: string;
  calories: number;
  last_used_at: string;
  created_at: string;
  updated_at: string;
};

export type FoodEntry = {
  id: string;
  user_id: string;
  entry_date: string;
  food_name: string;
  calories: number;
  saved_food_id: string | null;
  created_at: string;
  updated_at: string;
};

export type DailyTarget = {
  id: string;
  user_id: string;
  target_date: string;
  calorie_target: number;
  source_profile_snapshot: Record<string, unknown>;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      saved_foods: {
        Row: SavedFood;
        Insert: Omit<SavedFood, "id" | "created_at" | "updated_at" | "last_used_at"> & {
          id?: string;
          last_used_at?: string;
        };
        Update: Partial<Omit<SavedFood, "id" | "user_id" | "created_at">>;
      };
      food_entries: {
        Row: FoodEntry;
        Insert: Omit<FoodEntry, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Omit<FoodEntry, "id" | "user_id" | "created_at">>;
      };
      daily_targets: {
        Row: DailyTarget;
        Insert: Omit<DailyTarget, "id" | "created_at"> & { id?: string };
        Update: Partial<Omit<DailyTarget, "id" | "user_id" | "created_at">>;
      };
    };
  };
};
