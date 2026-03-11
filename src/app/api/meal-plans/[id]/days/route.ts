import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Update days (people count + dishes) for a meal plan
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { days } = body;

    for (const day of days) {
      // Update people counts
      await prisma.mealPlanDay.update({
        where: { id: day.id },
        data: {
          num_veg: day.num_veg,
          num_nonveg: day.num_nonveg,
          is_full_veg: day.is_full_veg,
        },
      });

      // Update dishes if provided
      if (day.dish_ids !== undefined) {
        await prisma.mealPlanDayDish.deleteMany({ where: { meal_plan_day_id: day.id } });
        if (day.dish_ids.length > 0) {
          await prisma.mealPlanDayDish.createMany({
            data: day.dish_ids.map((dish_id: string) => ({
              meal_plan_day_id: day.id,
              dish_id,
            })),
          });
        }
      }

      // Update kitchen items if provided
      if (day.kitchen_items !== undefined) {
        for (const ki of day.kitchen_items) {
          await prisma.kitchenItem.upsert({
            where: { meal_plan_day_id_ingredient_id: { meal_plan_day_id: day.id, ingredient_id: ki.ingredient_id } },
            update: { is_available: ki.is_available },
            create: {
              meal_plan_day_id: day.id,
              ingredient_id: ki.ingredient_id,
              is_available: ki.is_available,
            },
          });
        }
      }
    }

    const updatedPlan = await prisma.mealPlan.findUnique({
      where: { id: params.id },
      include: {
        days: {
          include: {
            dishes: { include: { dish: { include: { ingredients: { include: { ingredient: true } } } } } },
            kitchen_items: { include: { ingredient: true } },
          },
          orderBy: { date: "asc" },
        },
      },
    });

    return NextResponse.json(updatedPlan);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to update days" }, { status: 500 });
  }
}
