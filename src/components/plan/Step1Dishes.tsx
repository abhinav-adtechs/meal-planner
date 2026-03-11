"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Search, Leaf, Drumstick } from "lucide-react";
import { useWizard } from "./WizardContext";
import { DishCard } from "@/components/shared/DishCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Dish {
  id: string;
  name_en: string;
  name_hi: string;
  name_hi_roman: string;
  image_url?: string | null;
  is_veg: boolean;
  category: string;
}

const CATEGORIES = ["All", "breakfast", "lunch", "dinner", "snack"];

export function Step1Dishes() {
  const { state, setStep, updateDay, toggleDish } = useWizard();
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDishes() {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (activeCategory !== "All") params.set("category", activeCategory);
      const res = await fetch(`/api/dishes?${params}`);
      const data = await res.json();
      setDishes(data);
      setLoading(false);
    }
    fetchDishes();
  }, [search, activeCategory]);

  const currentDay = state.days[activeDayIndex];
  if (!currentDay) return null;

  const filteredDishes =
    currentDay.is_full_veg ? dishes.filter((d) => d.is_veg) : dishes;

  const selectedDishIds = new Set(currentDay.dishes.map((d) => d.dish_id));

  const handleNext = () => {
    const hasAnyDish = state.days.some((d) => d.dishes.length > 0);
    if (!hasAnyDish) {
      alert("Please select at least one dish for the batch.");
      return;
    }
    setStep(2);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Batch label */}
      <div className="bg-green-50 border-b border-green-100 px-4 py-3">
        <div className="text-xs text-green-700 font-medium">Batch: {state.batch_label}</div>
      </div>

      {/* Day tabs */}
      <div className="flex border-b border-gray-100 bg-white sticky top-0 z-10">
        {state.days.map((day, i) => (
          <button
            key={day.date}
            onClick={() => setActiveDayIndex(i)}
            className={cn(
              "flex-1 py-3 text-xs font-medium transition-colors relative",
              activeDayIndex === i
                ? "text-green-600 border-b-2 border-green-600"
                : "text-gray-500"
            )}
          >
            <div>{day.day_of_week.slice(0, 3).charAt(0).toUpperCase() + day.day_of_week.slice(1, 3)}</div>
            <div className="text-[10px] text-gray-400">{format(new Date(day.date), "d MMM")}</div>
            {day.dishes.length > 0 && (
              <span className="absolute top-1.5 right-2 w-4 h-4 bg-green-500 text-white text-[10px] rounded-full flex items-center justify-center">
                {day.dishes.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Day controls */}
      <div className="px-4 py-3 bg-white border-b border-gray-50 flex items-center justify-between">
        <div className="text-sm font-medium text-gray-700">
          {currentDay.day_of_week.charAt(0).toUpperCase() + currentDay.day_of_week.slice(1)}
        </div>
        {/* Veg toggle */}
        <button
          onClick={() => updateDay(activeDayIndex, { is_full_veg: !currentDay.is_full_veg, dishes: currentDay.is_full_veg ? currentDay.dishes : currentDay.dishes.filter(d => d.is_veg) })}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border",
            currentDay.is_full_veg
              ? "bg-green-100 text-green-700 border-green-300"
              : "bg-orange-50 text-orange-600 border-orange-200"
          )}
        >
          {currentDay.is_full_veg ? (
            <><Leaf className="w-3.5 h-3.5" /> Full Veg Day</>
          ) : (
            <><Drumstick className="w-3.5 h-3.5" /> Veg + Non-Veg</>
          )}
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pt-3 pb-2 bg-white sticky top-[89px] z-10 border-b border-gray-50">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes... (in Hindi or English)"
            className="pl-9 text-sm"
          />
        </div>

        {/* Category filter */}
        <div className="flex gap-2 mt-2 overflow-x-auto pb-1 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors",
                activeCategory === cat
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Dish grid */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-gray-100 animate-pulse aspect-square" />
            ))}
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-4xl mb-2">🔍</div>
            <div>No dishes found</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                selected={selectedDishIds.has(dish.id)}
                onClick={() =>
                  toggleDish(activeDayIndex, {
                    dish_id: dish.id,
                    dish_name_en: dish.name_en,
                    dish_name_hi: dish.name_hi,
                    is_veg: dish.is_veg,
                  })
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Selected summary */}
      {state.days.some(d => d.dishes.length > 0) && (
        <div className="px-4 py-3 bg-green-50 border-t border-green-100">
          <div className="text-xs text-green-700 space-y-1">
            {state.days.map((day, i) => (
              day.dishes.length > 0 && (
                <div key={i} className="flex gap-2">
                  <span className="font-medium w-7 flex-shrink-0">
                    {day.day_of_week.slice(0, 3).charAt(0).toUpperCase() + day.day_of_week.slice(1, 3)}:
                  </span>
                  <span className="truncate">{day.dishes.map(d => d.dish_name_en).join(", ")}</span>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-4 pb-6 pt-3 bg-white border-t border-gray-100">
        <Button onClick={handleNext} className="w-full" size="lg">
          Next: How many people? →
        </Button>
      </div>
    </div>
  );
}
