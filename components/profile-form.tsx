"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveProfile, updateProfile, type ActionState } from "@/app/actions";
import { activityLabels } from "@/lib/calories";
import type { Profile } from "@/lib/types";

const initialState: ActionState = { message: "" };

export function ProfileForm({ profile, mode }: { profile?: Profile; mode: "onboarding" | "settings" }) {
  const action = mode === "onboarding" ? saveProfile : updateProfile;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="form-grid profile">
      <label className="field">
        <span>Age</span>
        <input defaultValue={profile?.age ?? ""} max={100} min={13} name="age" required type="number" />
      </label>
      <label className="field">
        <span>Sex</span>
        <select defaultValue={profile?.sex ?? "male"} name="sex" required>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </label>
      <label className="field">
        <span>Height, cm</span>
        <input defaultValue={profile?.height_cm ?? ""} max={240} min={100} name="height_cm" required type="number" />
      </label>
      <label className="field">
        <span>Weight, kg</span>
        <input
          defaultValue={profile?.weight_kg ?? ""}
          max={300}
          min={30}
          name="weight_kg"
          required
          step="0.1"
          type="number"
        />
      </label>
      <label className="field full">
        <span>Activity</span>
        <select defaultValue={profile?.activity_level ?? "light"} name="activity_level" required>
          {Object.entries(activityLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="message full">
        The target uses the Mifflin-St Jeor estimate with a fat-loss deficit. It is a planning estimate, not medical
        advice.
      </div>
      <button className="button full" disabled={pending} type="submit">
        <Save size={18} /> {mode === "onboarding" ? "Save target" : "Update future target"}
      </button>
      {state.message ? (
        <p className="message full" role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
