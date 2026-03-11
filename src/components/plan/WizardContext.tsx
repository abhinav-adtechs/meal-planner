"use client";

import { createContext, useContext, useState, ReactNode } from "react";

export interface DishSelection {
  dish_id: string;
  dish_name_en: string;
  dish_name_hi: string;
  is_veg: boolean;
}

export interface DayPlan {
  date: string; // ISO string
  day_of_week: string;
  is_full_veg: boolean;
  num_veg: number;
  num_nonveg: number;
  dishes: DishSelection[];
}

export interface KitchenAvailability {
  day_index: number;
  ingredient_id: string;
  is_available: boolean;
}

export interface WizardState {
  step: number;
  batch_type: "MON_BATCH" | "THU_BATCH";
  batch_start: string;
  batch_label: string;
  days: DayPlan[];
  kitchen_availability: KitchenAvailability[];
  meal_plan_id: string | null;
  template_plan_id: string | null; // for restart-from-template
}

interface WizardContextType {
  state: WizardState;
  setStep: (step: number) => void;
  updateDay: (index: number, updates: Partial<DayPlan>) => void;
  toggleDish: (dayIndex: number, dish: DishSelection) => void;
  setKitchenAvailability: (items: KitchenAvailability[]) => void;
  updateKitchenItem: (dayIndex: number, ingredientId: string, isAvailable: boolean) => void;
  setMealPlanId: (id: string) => void;
  reset: () => void;
}

const WizardContext = createContext<WizardContextType | null>(null);

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error("useWizard must be used inside WizardProvider");
  return ctx;
}

interface WizardProviderProps {
  children: ReactNode;
  initialState: Partial<WizardState>;
}

export function WizardProvider({ children, initialState }: WizardProviderProps) {
  const [state, setState] = useState<WizardState>({
    step: 1,
    batch_type: "MON_BATCH",
    batch_start: new Date().toISOString(),
    batch_label: "",
    days: [],
    kitchen_availability: [],
    meal_plan_id: null,
    template_plan_id: null,
    ...initialState,
  });

  const setStep = (step: number) => setState((s) => ({ ...s, step }));

  const updateDay = (index: number, updates: Partial<DayPlan>) => {
    setState((s) => {
      const days = [...s.days];
      days[index] = { ...days[index], ...updates };
      return { ...s, days };
    });
  };

  const toggleDish = (dayIndex: number, dish: DishSelection) => {
    setState((s) => {
      const days = [...s.days];
      const day = { ...days[dayIndex] };
      const exists = day.dishes.find((d) => d.dish_id === dish.dish_id);
      if (exists) {
        day.dishes = day.dishes.filter((d) => d.dish_id !== dish.dish_id);
      } else {
        day.dishes = [...day.dishes, dish];
      }
      days[dayIndex] = day;
      return { ...s, days };
    });
  };

  const setKitchenAvailability = (items: KitchenAvailability[]) => {
    setState((s) => ({ ...s, kitchen_availability: items }));
  };

  const updateKitchenItem = (dayIndex: number, ingredientId: string, isAvailable: boolean) => {
    setState((s) => {
      const existing = s.kitchen_availability.find(
        (ki) => ki.day_index === dayIndex && ki.ingredient_id === ingredientId
      );
      if (existing) {
        return {
          ...s,
          kitchen_availability: s.kitchen_availability.map((ki) =>
            ki.day_index === dayIndex && ki.ingredient_id === ingredientId
              ? { ...ki, is_available: isAvailable }
              : ki
          ),
        };
      }
      return {
        ...s,
        kitchen_availability: [
          ...s.kitchen_availability,
          { day_index: dayIndex, ingredient_id: ingredientId, is_available: isAvailable },
        ],
      };
    });
  };

  const setMealPlanId = (id: string) => setState((s) => ({ ...s, meal_plan_id: id }));

  const reset = () =>
    setState({
      step: 1,
      batch_type: "MON_BATCH",
      batch_start: new Date().toISOString(),
      batch_label: "",
      days: [],
      kitchen_availability: [],
      meal_plan_id: null,
      template_plan_id: null,
    });

  return (
    <WizardContext.Provider
      value={{ state, setStep, updateDay, toggleDish, setKitchenAvailability, updateKitchenItem, setMealPlanId, reset }}
    >
      {children}
    </WizardContext.Provider>
  );
}
