"use client";

import { Minus, Plus, Users } from "lucide-react";
import { format } from "date-fns";
import { useWizard } from "./WizardContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function CounterInput({
  value,
  onChange,
  label,
  color,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  color: "green" | "orange";
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={cn(
          "w-2.5 h-2.5 rounded-full",
          color === "green" ? "bg-green-600" : "bg-orange-500"
        )} />
        <span className="text-sm font-medium text-gray-700">{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 active:scale-90 transition-all"
        >
          <Minus className="w-4 h-4 text-gray-600" />
        </button>
        <span className="w-8 text-center text-xl font-bold text-gray-800">{value}</span>
        <button
          onClick={() => onChange(value + 1)}
          className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center hover:opacity-90 active:scale-90 transition-all",
            color === "green" ? "bg-green-600 text-white" : "bg-orange-500 text-white"
          )}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function Step2Folks() {
  const { state, setStep, updateDay } = useWizard();

  const handleNext = async () => {
    const hasAnyPerson = state.days.some((d) => d.num_veg + d.num_nonveg > 0);
    if (!hasAnyPerson) {
      alert("Please add at least 1 person for at least one day.");
      return;
    }
    setStep(3);
  };

  const applyToAll = (dayIndex: number) => {
    const sourceDay = state.days[dayIndex];
    state.days.forEach((_, i) => {
      if (i !== dayIndex) {
        updateDay(i, { num_veg: sourceDay.num_veg, num_nonveg: sourceDay.num_nonveg });
      }
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Kitne log khaenge?</h2>
            <p className="text-sm text-gray-500">How many people per day?</p>
          </div>
        </div>

        {state.days.map((day, i) => {
          const hasDishes = day.dishes.length > 0;
          const total = day.num_veg + day.num_nonveg;

          return (
            <div
              key={day.date}
              className={cn(
                "bg-white rounded-2xl border p-4 space-y-4",
                hasDishes ? "border-gray-100 shadow-sm" : "border-gray-100 opacity-60"
              )}
            >
              {/* Day header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-gray-800">
                    {day.day_of_week.charAt(0).toUpperCase() + day.day_of_week.slice(1)}
                  </div>
                  <div className="text-xs text-gray-400">{format(new Date(day.date), "EEE, d MMM yyyy")}</div>
                </div>
                {total > 0 && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                    {total} total
                  </span>
                )}
              </div>

              {/* Dishes for this day */}
              {day.dishes.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {day.dishes.map((d) => (
                    <span
                      key={d.dish_id}
                      className={cn(
                        "text-xs px-2 py-0.5 rounded-full",
                        d.is_veg ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                      )}
                    >
                      {d.dish_name_en}
                    </span>
                  ))}
                </div>
              )}

              {!hasDishes && (
                <p className="text-xs text-gray-400 italic">No dishes selected for this day</p>
              )}

              {/* Counters */}
              <div className="space-y-3">
                <CounterInput
                  value={day.num_veg}
                  onChange={(v) => updateDay(i, { num_veg: v })}
                  label="Vegetarian"
                  color="green"
                />
                {!day.is_full_veg && (
                  <CounterInput
                    value={day.num_nonveg}
                    onChange={(v) => updateDay(i, { num_nonveg: v })}
                    label="Non-Vegetarian"
                    color="orange"
                  />
                )}
              </div>

              {/* Apply to all */}
              {i === 0 && state.days.length > 1 && total > 0 && (
                <button
                  onClick={() => applyToAll(0)}
                  className="text-xs text-blue-600 font-medium hover:underline"
                >
                  Apply same count to all days
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 pb-6 pt-3 bg-white border-t border-gray-100 flex gap-3">
        <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
          ← Back
        </Button>
        <Button onClick={handleNext} className="flex-1" size="lg">
          Next: Kitchen Check →
        </Button>
      </div>
    </div>
  );
}
