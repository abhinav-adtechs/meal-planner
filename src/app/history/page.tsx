import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { format, addDays } from "date-fns";
import { ArrowLeft, MessageCircle, Calendar, ChevronRight } from "lucide-react";

export const revalidate = 0;

async function getHistory() {
  try {
    return await prisma.mealPlan.findMany({
      include: {
        days: {
          include: {
            dishes: { include: { dish: true } },
          },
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

export default async function HistoryPage() {
  const plans = await getHistory();

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="font-semibold text-gray-900">Order History</h1>
            <p className="text-sm text-gray-500">{plans.length} meal plans</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-5">
        {plans.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="font-semibold text-gray-700 mb-2">No history yet</h3>
            <p className="text-sm text-gray-400 mb-6">Start your first meal plan!</p>
            <Link
              href="/plan/new"
              className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium text-sm hover:bg-green-700 transition-colors"
            >
              Start New Plan
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {plans.map((plan) => {
              const batchEnd = addDays(new Date(plan.batch_start), 2);
              const allDishes = plan.days.flatMap((d) => d.dishes.map((dd) => dd.dish.name_en));
              const uniqueDishes = [...new Set(allDishes)];

              return (
                <Link
                  key={plan.id}
                  href={`/history/${plan.id}`}
                  className="block bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:border-green-200 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-1.5 self-stretch rounded-full ${plan.status === "COMPLETED" ? "bg-green-500" : "bg-amber-400"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-semibold text-gray-800">
                            {format(new Date(plan.batch_start), "EEE d MMM")} – {format(batchEnd, "EEE d MMM")}
                          </span>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${plan.status === "COMPLETED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                          {plan.status === "COMPLETED" ? "Done" : "Draft"}
                        </span>
                      </div>

                      {/* Dishes */}
                      <div className="text-xs text-gray-500 mb-2 line-clamp-2">
                        {uniqueDishes.length > 0
                          ? uniqueDishes.slice(0, 5).join(" · ") + (uniqueDishes.length > 5 ? ` +${uniqueDishes.length - 5}` : "")
                          : "No dishes selected"}
                      </div>

                      {/* Meta */}
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>{format(new Date(plan.created_at), "d MMM yyyy, h:mm a")}</span>
                        {plan.prompt?.sent_at && (
                          <span className="flex items-center gap-1 text-green-600">
                            <MessageCircle className="w-3 h-3" />
                            Sent
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
