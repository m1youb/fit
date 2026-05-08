"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Settings, Trash2, X } from "lucide-react";
import { addFoodEntry, deleteFoodEntry, updateFoodEntry } from "@/app/actions";
import { formatLongDate, shiftDate, todayISO } from "@/lib/dates";
import type { DailyTarget, FoodEntry, Profile, SavedFood } from "@/lib/types";

export function DayTracker({
  date,
  entries,
  savedFoods,
  target,
  profile
}: {
  date: string;
  entries: FoodEntry[];
  savedFoods: SavedFood[];
  target: DailyTarget;
  profile: Profile;
}) {
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const today = todayISO();
  const previousDate = shiftDate(date, -1);
  const nextDate = shiftDate(date, 1);
  const canGoNext = nextDate <= today;
  const total = entries.reduce((sum, entry) => sum + entry.calories, 0);
  const remaining = target.calorie_target - total;

  const savedFoodMap = useMemo(() => {
    const map = new Map<string, SavedFood>();
    savedFoods.forEach((food) => map.set(food.name.toLowerCase(), food));
    return map;
  }, [savedFoods]);

  function handleFoodNameChange(nextName: string) {
    setFoodName(nextName);
    const savedFood = savedFoodMap.get(nextName.toLowerCase());
    if (savedFood) {
      setCalories(String(savedFood.calories));
    }
  }

  return (
    <main className="shell">
      <div className="app-frame">
        <header className="topbar">
          <div className="brand">
            <strong>Fit Log</strong>
            <span>{profile.current_calorie_target} kcal daily target</span>
          </div>
          <Link aria-label="Settings" className="icon-link" href="/settings" title="Settings">
            <Settings size={19} />
          </Link>
        </header>

        <nav aria-label="Day navigation" className="date-rail">
          <Link aria-label="Previous day" className="icon-link" href={`/?date=${previousDate}`} title="Previous day">
            <ChevronLeft size={20} />
          </Link>
          <div className="date-card">
            <label htmlFor="date-picker">
              <CalendarDays size={14} style={{ verticalAlign: "-2px" }} /> {formatLongDate(date)}
            </label>
            <input
              id="date-picker"
              max={today}
              onChange={(event) => {
                window.location.href = `/?date=${event.target.value}`;
              }}
              type="date"
              value={date}
            />
          </div>
          {canGoNext ? (
            <Link aria-label="Next day" className="icon-link" href={`/?date=${nextDate}`} title="Next day">
              <ChevronRight size={20} />
            </Link>
          ) : (
            <span aria-hidden="true" className="icon-link" style={{ opacity: 0.38 }}>
              <ChevronRight size={20} />
            </span>
          )}
        </nav>

        <section className="panel">
          <form action={addFoodEntry} className="form-grid">
            <input name="entry_date" type="hidden" value={date} />
            <label className="field">
              <span>Food</span>
              <input
                autoComplete="off"
                list="saved-foods"
                name="food_name"
                onChange={(event) => handleFoodNameChange(event.target.value)}
                placeholder="Chicken wrap"
                required
                value={foodName}
              />
            </label>
            <div className="two-col">
              <label className="field">
                <span>Calories</span>
                <input
                  max={10000}
                  min={0}
                  name="calories"
                  onChange={(event) => setCalories(event.target.value)}
                  placeholder="520"
                  required
                  type="number"
                  value={calories}
                />
              </label>
              <button className="button" type="submit">
                <Plus size={18} /> Add food
              </button>
            </div>
            <datalist id="saved-foods">
              {savedFoods.map((food) => (
                <option key={food.id} value={food.name}>
                  {food.calories} kcal
                </option>
              ))}
            </datalist>
          </form>

          <div className="entry-list">
            {entries.length === 0 ? (
              <div className="empty">No foods logged for this day.</div>
            ) : (
              entries.map((entry) => (
                <div className="entry-row" key={entry.id}>
                  {editingId === entry.id ? (
                    <form action={updateFoodEntry} className="inline-edit">
                      <input name="id" type="hidden" value={entry.id} />
                      <input name="entry_date" type="hidden" value={date} />
                      <label className="field">
                        <span>Food</span>
                        <input defaultValue={entry.food_name} name="food_name" required />
                      </label>
                      <div className="two-col">
                        <label className="field">
                          <span>Calories</span>
                          <input defaultValue={entry.calories} max={10000} min={0} name="calories" required type="number" />
                        </label>
                        <div className="two-col">
                          <button className="button" type="submit">
                            Save
                          </button>
                          <button className="button secondary" onClick={() => setEditingId(null)} type="button">
                            <X size={18} /> Cancel
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="entry-main">
                        <strong>{entry.food_name}</strong>
                        <span>{new Date(entry.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      <span className="entry-calories">{entry.calories} kcal</span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="icon-button" onClick={() => setEditingId(entry.id)} title="Edit" type="button">
                          <Pencil size={17} />
                        </button>
                        <form action={deleteFoodEntry}>
                          <input name="id" type="hidden" value={entry.id} />
                          <input name="entry_date" type="hidden" value={date} />
                          <button className="icon-button" title="Delete" type="submit">
                            <Trash2 size={17} />
                          </button>
                        </form>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <aside className="summary-bar">
        <div className="summary-inner">
          <div>
            <span className="summary-number">{total} kcal</span>
            <span className="summary-detail">Target {target.calorie_target} kcal</span>
          </div>
          <div className={remaining < 0 ? "remaining over" : "remaining"}>
            {remaining < 0 ? `${Math.abs(remaining)} over` : `${remaining} left`}
          </div>
        </div>
      </aside>
    </main>
  );
}
