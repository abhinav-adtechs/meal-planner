import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const mealPlans = await prisma.mealPlan.findMany({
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
    return NextResponse.json(mealPlans);
  } catch {
    return NextResponse.json({ error: "Failed to fetch meal plans" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { batch_start, batch_type, days } = body;

    const mealPlan = await prisma.mealPlan.create({
      data: {
        batch_start: new Date(batch_start),
        batch_type,
        status: "DRAFT",
        days: {
          create: (days || []).map((day: {
            date: string;
            day_of_week: string;
            is_full_veg: boolean;
            num_veg: number;
            num_nonveg: number;
            dish_ids: string[];
          }) => ({
            date: new Date(day.date),
            day_of_week: day.day_of_week,
            is_full_veg: day.is_full_veg ?? false,
            num_veg: day.num_veg ?? 0,
            num_nonveg: day.num_nonveg ?? 0,
            dishes: {
              create: (day.dish_ids || []).map((dish_id: string) => ({ dish_id })),
            },
          })),
        },
      },
      include: {
        days: {
          include: {
            dishes: { include: { dish: true } },
          },
        },
      },
    });
    return NextResponse.json(mealPlan, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create meal plan" }, { status: 500 });
  }
}
