"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Package, CheckCircle2, Circle, ShoppingCart } from "lucide-react";
import { useWizard } from "./WizardContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Ingredient {
  id: string;
  name_en: string;
  name_hi: string;
  name_hi_roman: string;
  category: string;
  image_url?: string | null;
}

interface DayIngredient {
  ingredient: Ingredient;
  calculatedQty: number;
  unit: string;
  dishNames: string[];
}

interface DayIngredients {
  dayIndex: number;
  dayName: string;
  date: string;
  ingredients: DayIngredient[];
}

interface GeneralItem {
  id: string;
  ingredient: Ingredient;
  quantity: number;
  unit: string;
  is_active: boolean;
}

function groupByCategory(ingredients: DayIngredient[]): Record<string, DayIngredient[]> {
  return ingredients.reduce((acc, item) => {
    const cat = item.ingredient.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, DayIngredient[]>);
}

export function Step3Kitchen() {
  const { state, setStep, updateKitchenItem } = useWizard();
  const [dayIngredients, setDayIngredients] = useState<DayIngredients[]>([]);
  const [generalItems, setGeneralItems] = useState<GeneralItem[]>([]);
  const [generalItemsEnabled, setGeneralItemsEnabled] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  // Calculate ingredients from selected dishes
  useEffect(() => {
    async function calcIngredients() {
      setLoading(true);
      try {
        // Fetch full dish details for all selected dishes
        const dishIds = [...new Set(state.days.flatMap((d) => d.dishes.map((dd) => dd.dish_id)))];
        if (dishIds.length === 0) {
          setDayIngredients([]);
          setLoading(false);
          return;
        }

        const dishDetails: Record<string, {
          id: string;
          name_en: string;
          is_veg: boolean;
          ingredients: Array<{
            ingredient_id: string;
            quantity_per_person: number;
            unit: string;
            ingredient: Ingredient;
          }>;
        }> = {};

        await Promise.all(
          dishIds.map(async (id) => {
            const res = await fetch(`/api/dishes/${id}`);
            const data = await res.json();
            dishDetails[id] = data;
          })
        );

        const result: DayIngredients[] = state.days.map((day, i) => {
          const totalPeople = day.num_veg + day.num_nonveg;
          const effectivePeople = totalPeople > 0 ? totalPeople : 2; // fallback
          const ingredientMap: Record<string, DayIngredient> = {};

          for (const dishSel of day.dishes) {
            const dish = dishDetails[dishSel.dish_id];
            if (!dish) continue;

            const people = dish.is_veg ? effectivePeople : Math.max(day.num_nonveg, 1);

            for (const di of dish.ingredients) {
              const key = `${di.ingredient_id}-${di.unit}`;
              if (!ingredientMap[key]) {
                ingredientMap[key] = {
                  ingredient: di.ingredient,
                  calculatedQty: 0,
                  unit: di.unit,
                  dishNames: [],
                };
              }
              ingredientMap[key].calculatedQty += di.quantity_per_person * people;
              if (!ingredientMap[key].dishNames.includes(dish.name_en)) {
                ingredientMap[key].dishNames.push(dish.name_en);
              }
            }
          }

          return {
            dayIndex: i,
            dayName: day.day_of_week.charAt(0).toUpperCase() + day.day_of_week.slice(1),
            date: day.date,
            ingredients: Object.values(ingredientMap),
          };
        });

        setDayIngredients(result.filter((d) => d.ingredients.length > 0));

        // Fetch general items
        const giRes = await fetch("/api/general-items");
        const giData: GeneralItem[] = await giRes.json();
        setGeneralItems(giData);
        const enabledMap: Record<string, boolean> = {};
        giData.forEach((gi) => { enabledMap[gi.id] = gi.is_active; });
        setGeneralItemsEnabled(enabledMap);
      } finally {
        setLoading(false);
      }
    }
    calcIngredients();
  }, []);

  const isAvailable = (dayIndex: number, ingredientId: string) => {
    const item = state.kitchen_availability.find(
      (ki) => ki.day_index === dayIndex && ki.ingredient_id === ingredientId
    );
    return item?.is_available ?? false;
  };

  const currentDayData = dayIngredients.find((d) => d.dayIndex === activeDayIndex) || dayIngredients[0];
  const grouped = currentDayData ? groupByCategory(currentDayData.ingredients) : {};

  const handleNext = () => setStep(4);

  const formatQty = (qty: number, unit: string) => {
    const rounded = Math.round(qty * 100) / 100;
    return `${rounded} ${unit}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-4 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Kitchen Mein Kya Hai?</h2>
            <p className="text-sm text-gray-500">Tick what you already have</p>
          </div>
        </div>
      </div>

      {/* Day tabs */}
      {dayIngredients.length > 1 && (
        <div className="flex border-b border-gray-100 bg-white">
          {dayIngredients.map((d) => (
            <button
              key={d.dayIndex}
              onClick={() => setActiveDayIndex(d.dayIndex)}
              className={cn(
                "flex-1 py-2.5 text-xs font-medium transition-colors",
                activeDayIndex === d.dayIndex
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500"
              )}
            >
              <div>{d.dayName.slice(0, 3)}</div>
              <div className="text-[10px] text-gray-400">{format(new Date(d.date), "d MMM")}</div>
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="text-gray-400 text-sm">Calculating ingredients...</div>
          </div>
        ) : (
          <div className="px-4 py-4 space-y-5">
            {/* Dish ingredients by category */}
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {category}
                </h3>
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden divide-y divide-gray-50">
                  {items.map((item) => {
                    const available = isAvailable(
                      currentDayData?.dayIndex ?? 0,
                      item.ingredient.id
                    );
                    return (
                      <button
                        key={item.ingredient.id}
                        onClick={() =>
                          updateKitchenItem(
                            currentDayData?.dayIndex ?? 0,
                            item.ingredient.id,
                            !available
                          )
                        }
                        className={cn(
                          "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                          available ? "bg-green-50/50" : "bg-white hover:bg-gray-50"
                        )}
                      >
                        {available ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className={cn(
                            "text-sm font-medium",
                            available ? "text-gray-400 line-through" : "text-gray-800"
                          )}>
                            {item.ingredient.name_en}
                          </div>
                          <div className="text-xs text-gray-400">
                            {item.ingredient.name_hi} · {item.dishNames.join(", ")}
                          </div>
                        </div>
                        <div className={cn(
                          "text-xs font-medium flex-shrink-0",
                          available ? "text-gray-400" : "text-gray-600"
                        )}>
                          {formatQty(item.calculatedQty, item.unit)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* General items */}
            {generalItems.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  General Items (always order)
                </h3>
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden divide-y divide-gray-50">
                  {generalItems.map((gi) => (
                    <div
                      key={gi.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <button
                        onClick={() =>
                          setGeneralItemsEnabled((prev) => ({ ...prev, [gi.id]: !prev[gi.id] }))
                        }
                      >
                        {generalItemsEnabled[gi.id] ? (
                          <ShoppingCart className="w-5 h-5 text-blue-500" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-300" />
                        )}
                      </button>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-800">{gi.ingredient.name_en}</div>
                        <div className="text-xs text-gray-400">{gi.ingredient.name_hi}</div>
                      </div>
                      <div className="text-xs text-gray-600 font-medium">
                        {gi.quantity} {gi.unit}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 pb-6 pt-3 bg-white border-t border-gray-100 flex gap-3">
        <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
          ← Back
        </Button>
        <Button onClick={handleNext} className="flex-1" size="lg">
          Generate Order →
        </Button>
      </div>
    </div>
  );
}
