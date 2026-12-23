import { useMemo, useState } from "react";
import { MealDialog } from "@/components/forms";
import { Button, EmptyState, PageHeader, Panel } from "@/components/ui";
import { MEAL_SLOTS } from "@/lib/journal/types";
import { formatShort, todayKey } from "@/lib/journal/dates";
import { useJournal } from "@/lib/journal/store";
import type { Meal } from "@/lib/journal/types";

export function FoodPage() {
  const meals = useJournal((state) => state.meals);
  const water = useJournal((state) => state.water);
  const goal = useJournal((state) => state.settings.waterGoal);
  const setWater = useJournal((state) => state.setWater);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Meal | null>(null);
  const today = todayKey();
  const glasses = water.find((item) => item.date === today)?.glasses ?? 0;
  const todayMeals = useMemo(
    () =>
      meals
        .filter((meal) => meal.date === today)
        .sort((a, b) => MEAL_SLOTS.indexOf(a.slot) - MEAL_SLOTS.indexOf(b.slot)),
    [meals, today],
  );
  const earlier = useMemo(() => {
    const dates = [...new Set(meals.filter((meal) => meal.date !== today).map((meal) => meal.date))].sort((a, b) => b.localeCompare(a));
    return dates.slice(0, 10);
  }, [meals, today]);
  const kcal = todayMeals.reduce((sum, meal) => sum + (meal.kcal ?? 0), 0);
  const hasKcal = todayMeals.some((meal) => meal.kcal != null);

  return (
    <div>
      <PageHeader
        kicker="Еда и вода"
        title="Питание"
        action={
          <Button type="button" onClick={() => { setEditing(null); setOpen(true); }}>
            + Приём пищи
          </Button>
        }
      />
      <Panel>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">Вода сегодня</p>
            <p className="font-display text-3xl tabular-nums">
              {glasses}
              <span className="text-lg text-muted"> / {goal}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={() => setWater(today, Math.max(0, glasses - 1))} aria-label="Убрать стакан">
              −
            </Button>
            <Button type="button" variant="soft" onClick={() => setWater(today, glasses + 1)}>
              + стакан
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {Array.from({ length: goal }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${index + 1} стаканов`}
              onClick={() => setWater(today, index + 1 === glasses ? index : index + 1)}
              className={`size-11 rounded-full border ${index < glasses ? "border-accent bg-accent" : "border-line bg-bg"}`}
            />
          ))}
        </div>
      </Panel>

      <div className="mt-4 mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-2xl">Сегодня</h2>
        {hasKcal ? <p className="text-sm tabular-nums text-muted">{kcal} ккал</p> : null}
      </div>
      {todayMeals.length === 0 ? (
        <EmptyState title="Приёмов пищи нет" text="Запишите завтрак, обед, ужин или перекус. Калории необязательны." />
      ) : (
        <MealList meals={todayMeals} onEdit={(meal) => { setEditing(meal); setOpen(true); }} />
      )}

      {earlier.length > 0 ? (
        <div className="mt-6 space-y-4">
          <h2 className="font-display text-2xl">Раньше</h2>
          {earlier.map((date) => (
            <div key={date}>
              <p className="mb-2 text-sm text-muted">{formatShort(date)}</p>
              <MealList
                meals={meals.filter((meal) => meal.date === date).sort((a, b) => MEAL_SLOTS.indexOf(a.slot) - MEAL_SLOTS.indexOf(b.slot))}
                onEdit={(meal) => { setEditing(meal); setOpen(true); }}
              />
            </div>
          ))}
        </div>
      ) : null}

      <MealDialog open={open} onOpenChange={setOpen} initial={editing} />
    </div>
  );
}

function MealList({ meals, onEdit }: { meals: Meal[]; onEdit: (meal: Meal) => void }) {
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {meals.map((meal) => (
        <li key={meal.id}>
          <button type="button" className="flex w-full items-center gap-3 px-4 py-3 text-left" onClick={() => onEdit(meal)}>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted capitalize">{meal.slot}</span>
              <span className="block truncate text-sm">{meal.title}</span>
            </span>
            <span className="text-sm tabular-nums text-muted">{meal.kcal == null ? "" : `${meal.kcal} ккал`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
