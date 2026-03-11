"use client";

import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, getDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MealPlan {
  id: string;
  batch_start: string;
  batch_type: string;
  status: string;
  days: { date: string }[];
}

interface CalendarViewProps {
  mealPlans: MealPlan[];
}

export function CalendarView({ mealPlans }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Collect all dates that have meal plan entries
  const plannedDates = new Set<string>();
  const completedDates = new Set<string>();
  for (const plan of mealPlans) {
    for (const day of plan.days) {
      const dateStr = format(new Date(day.date), "yyyy-MM-dd");
      plannedDates.add(dateStr);
      if (plan.status === "COMPLETED") completedDates.add(dateStr);
    }
  }

  const startDayOfWeek = getDay(monthStart); // 0=Sun
  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h3 className="font-semibold text-gray-800 text-base">
          {format(currentMonth, "MMMM yyyy")}
        </h3>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 mb-2">
        {dayNames.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {/* Empty cells for offset */}
        {Array.from({ length: startDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const isToday = isSameDay(day, new Date());
          const hasCompletedPlan = completedDates.has(dateStr);
          const hasDraftPlan = plannedDates.has(dateStr) && !completedDates.has(dateStr);
          const isWeekend = getDay(day) === 0 || getDay(day) === 6;
          const isOrderDay = getDay(day) === 1 || getDay(day) === 4; // Mon or Thu

          return (
            <div
              key={dateStr}
              className={cn(
                "flex flex-col items-center py-1 rounded-lg",
                isToday && "bg-green-50",
              )}
            >
              <span
                className={cn(
                  "text-sm w-8 h-8 flex items-center justify-center rounded-full font-medium",
                  isToday && "bg-green-600 text-white",
                  !isToday && isOrderDay && "text-green-700 font-bold",
                  !isToday && !isOrderDay && "text-gray-700",
                  !isSameMonth(day, currentMonth) && "text-gray-300",
                )}
              >
                {format(day, "d")}
              </span>
              {/* Dot indicators */}
              <div className="h-1.5 flex gap-0.5 mt-0.5">
                {hasCompletedPlan && (
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                )}
                {hasDraftPlan && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          Ordered
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          Draft
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="text-green-700 font-bold text-xs">M/T</span>
          Order days
        </div>
      </div>
    </div>
  );
}
