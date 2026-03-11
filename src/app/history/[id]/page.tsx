import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { format, addDays } from "date-fns";
import { ArrowLeft, Copy, MessageCircle, RotateCcw, Calendar } from "lucide-react";
import { HistoryDetailClient } from "./HistoryDetailClient";

export const revalidate = 0;

async function getPlan(id: string) {
  try {
    return await prisma.mealPlan.findUnique({
      where: { id },
      include: {
        days: {
          include: {
            dishes: { include: { dish: true } },
            kitchen_items: { include: { ingredient: true } },
          },
          orderBy: { date: "asc" },
        },
        prompt: true,
      },
    });
  } catch {
    return null;
  }
}

export default async function HistoryDetailPage({ params }: { params: { id: string } }) {
  const plan = await getPlan(params.id);
  if (!plan) notFound();

  const batchEnd = addDays(new Date(plan.batch_start), 2);

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3 mb-3">
          <Link href="/history" className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div className="flex-1">
            <h1 className="font-semibold text-gray-900">
              {format(new Date(plan.batch_start), "EEE d MMM")} – {format(batchEnd, "EEE d MMM")}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${plan.status === "COMPLETED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                {plan.status === "COMPLETED" ? "Completed" : "Draft"}
              </span>
              <span className="text-xs text-gray-400">{format(new Date(plan.created_at), "d MMM yyyy")}</span>
            </div>
          </div>
        </div>

        {/* Restart CTA */}
        <Link
          href={`/plan/new?template=${plan.id}`}
          className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 text-sm font-medium text-green-700 hover:bg-green-100 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Restart with this template
        </Link>
      </div>

      <div className="px-4 py-5 space-y-4">
        {/* Day-wise dishes */}
        {plan.days.map((day) => {
          const dishNames = day.dishes.map((dd) => dd.dish);
          return (
            <div key={day.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="font-semibold text-gray-800 text-sm">
                  {day.day_of_week.charAt(0).toUpperCase() + day.day_of_week.slice(1)}, {format(new Date(day.date), "d MMM")}
                </span>
                <span className="text-xs text-gray-400 ml-auto">
                  {day.num_veg}V + {day.num_nonveg}NV people
                </span>
              </div>
              <div className="px-4 py-3">
                {dishNames.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No dishes</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {dishNames.map((dish) => (
                      <span
                        key={dish.id}
                        className={`text-xs px-3 py-1 rounded-full font-medium ${dish.is_veg ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}
                      >
                        {dish.name_en}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Prompt section */}
        {plan.prompt && (
          <HistoryDetailClient
            promptId={plan.prompt.id}
            promptText={plan.prompt.prompt_text}
            sentAt={plan.prompt.sent_at?.toISOString() ?? null}
          />
        )}
      </div>
    </div>
  );
}
