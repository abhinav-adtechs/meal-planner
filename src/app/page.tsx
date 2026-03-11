import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CalendarView } from "@/components/home/CalendarView";
import { ChefHat, History, Carrot, UtensilsCrossed, Plus } from "lucide-react";
import { format } from "date-fns";

export const revalidate = 0;

async function getMealPlans() {
  try {
    return await prisma.mealPlan.findMany({
      include: {
        days: { select: { date: true } },
        prompt: { select: { sent_at: true } },
      },
      orderBy: { created_at: "desc" },
    });
  } catch {
    return [];
  }
}

async function getRecentPlans() {
  try {
    return await prisma.mealPlan.findMany({
      take: 3,
      include: {
        days: {
          include: { dishes: { include: { dish: true } } },
          orderBy: { date: "asc" },
        },
        prompt: true,
      },
      orderBy: { created_at: "desc" },
    });
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [mealPlans, recentPlans] = await Promise.all([getMealPlans(), getRecentPlans()]);

  const completedCount = mealPlans.filter((p) => p.status === "COMPLETED").length;
  const draftCount = mealPlans.filter((p) => p.status === "DRAFT").length;

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-green-600 px-4 pt-12 pb-8 text-white">
        <div className="flex items-center gap-3 mb-1">
          <ChefHat className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold">Meal Planner</h1>
            <p className="text-green-100 text-sm">Rasoi ka helper 🍳</p>
          </div>
        </div>
        <div className="flex gap-4 mt-4">
          <div className="bg-green-700/50 rounded-xl px-4 py-2 text-center">
            <div className="text-xl font-bold">{completedCount}</div>
            <div className="text-xs text-green-100">Orders done</div>
          </div>
          <div className="bg-green-700/50 rounded-xl px-4 py-2 text-center">
            <div className="text-xl font-bold">{draftCount}</div>
            <div className="text-xs text-green-100">Drafts</div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-2 pb-8 space-y-5">
        {/* Primary CTA */}
        <Link
          href="/plan/new"
          className="flex items-center gap-4 bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:border-green-300 transition-all active:scale-[0.98]"
        >
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Plus className="w-7 h-7 text-green-600" />
          </div>
          <div>
            <div className="font-semibold text-gray-900 text-base">Nayi Meal Plan</div>
            <div className="text-sm text-gray-500">Start a new meal plan</div>
          </div>
          <div className="ml-auto text-gray-300">›</div>
        </Link>

        {/* Calendar */}
        <CalendarView mealPlans={mealPlans} />

        {/* Secondary CTAs */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/history"
            className="flex flex-col items-center gap-2 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:border-blue-300 transition-all active:scale-[0.98] text-center"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <History className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="font-medium text-gray-800 text-sm">Order History</div>
              <div className="text-xs text-gray-400">Past prompts</div>
            </div>
          </Link>

          <Link
            href="/manage/ingredients"
            className="flex flex-col items-center gap-2 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:border-orange-300 transition-all active:scale-[0.98] text-center"
          >
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Carrot className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <div className="font-medium text-gray-800 text-sm">Ingredients</div>
              <div className="text-xs text-gray-400">Add / edit</div>
            </div>
          </Link>

          <Link
            href="/manage/dishes"
            className="flex flex-col items-center gap-2 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:border-purple-300 transition-all active:scale-[0.98] text-center"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <div className="font-medium text-gray-800 text-sm">Dishes</div>
              <div className="text-xs text-gray-400">Add / edit</div>
            </div>
          </Link>
        </div>

        {/* Recent plans */}
        {recentPlans.length > 0 && (
          <div>
            <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Recent Plans</h2>
            <div className="space-y-3">
              {recentPlans.map((plan) => {
                const allDishes = plan.days.flatMap((d) => d.dishes.map((dd) => dd.dish.name_en));
                const batchEnd = new Date(plan.batch_start);
                batchEnd.setDate(batchEnd.getDate() + 2);
                return (
                  <Link
                    key={plan.id}
                    href={`/history/${plan.id}`}
                    className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:border-green-200 transition-all"
                  >
                    <div className={`w-2 h-full min-h-12 rounded-full ${plan.status === "COMPLETED" ? "bg-green-500" : "bg-amber-400"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800">
                        {format(new Date(plan.batch_start), "EEE d MMM")} – {format(batchEnd, "EEE d MMM")}
                      </div>
                      <div className="text-xs text-gray-400 truncate mt-0.5">
                        {allDishes.length > 0 ? allDishes.slice(0, 3).join(", ") + (allDishes.length > 3 ? "..." : "") : "No dishes selected"}
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${plan.status === "COMPLETED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                      {plan.status === "COMPLETED" ? "Done" : "Draft"}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
