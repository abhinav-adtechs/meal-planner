import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateInstamrtPrompt, OrderItem, DishSummary } from "@/lib/prompt-generator";
import { format } from "date-fns";
import { addDays } from "date-fns";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { meal_plan_id } = body;

    const mealPlan = await prisma.mealPlan.findUnique({
      where: { id: meal_plan_id },
      include: {
        days: {
          include: {
            dishes: {
              include: {
                dish: {
                  include: {
                    ingredients: { include: { ingredient: true } },
                  },
                },
              },
            },
            kitchen_items: { include: { ingredient: true } },
          },
          orderBy: { date: "asc" },
        },
      },
    });

    if (!mealPlan) return NextResponse.json({ error: "Meal plan not found" }, { status: 404 });

    // Get general order items
    const generalItems = await prisma.generalOrderItem.findMany({
      where: { is_active: true },
      include: { ingredient: true },
    });

    // Calculate ingredients needed
    const ingredientTotals: Record<string, { name_en: string; name_hi: string; quantity: number; unit: string }> = {};

    for (const day of mealPlan.days) {
      const totalPeople = day.num_veg + day.num_nonveg;
      const availableIngredientIds = new Set(
        day.kitchen_items.filter((ki) => ki.is_available).map((ki) => ki.ingredient_id)
      );

      for (const dayDish of day.dishes) {
        const dish = dayDish.dish;
        for (const di of dish.ingredients) {
          if (availableIngredientIds.has(di.ingredient_id)) continue;

          const key = `${di.ingredient_id}-${di.unit}`;
          if (!ingredientTotals[key]) {
            ingredientTotals[key] = {
              name_en: di.ingredient.name_en,
              name_hi: di.ingredient.name_hi,
              quantity: 0,
              unit: di.unit,
            };
          }

          const peopleCount =
            dish.is_veg ? day.num_veg + day.num_nonveg : day.num_nonveg;
          ingredientTotals[key].quantity += di.quantity_per_person * Math.max(peopleCount, totalPeople > 0 ? totalPeople : 1);
        }
      }
    }

    // Add general items
    for (const gi of generalItems) {
      const key = `general-${gi.ingredient_id}-${gi.unit}`;
      ingredientTotals[key] = {
        name_en: gi.ingredient.name_en,
        name_hi: gi.ingredient.name_hi,
        quantity: gi.quantity,
        unit: gi.unit,
      };
    }

    const orderItems: OrderItem[] = Object.values(ingredientTotals).filter((i) => i.quantity > 0);

    // Build dish summary
    const dishSummary: DishSummary[] = mealPlan.days.map((day) => ({
      day: day.day_of_week.charAt(0).toUpperCase() + day.day_of_week.slice(1),
      date: format(new Date(day.date), "d MMM"),
      dishes: day.dishes.map((dd) => dd.dish.name_en),
    }));

    const batchEnd = addDays(new Date(mealPlan.batch_start), 2);
    const batchLabel = `${format(new Date(mealPlan.batch_start), "EEE d MMM")} – ${format(batchEnd, "EEE d MMM")}`;

    const promptText = generateInstamrtPrompt({ batchLabel, orderItems, dishSummary });

    // Save or update prompt
    const prompt = await prisma.orderPrompt.upsert({
      where: { meal_plan_id },
      update: {
        prompt_text: promptText,
        items_json: JSON.stringify(orderItems),
      },
      create: {
        meal_plan_id,
        prompt_text: promptText,
        items_json: JSON.stringify(orderItems),
      },
    });

    // Mark meal plan as completed
    await prisma.mealPlan.update({
      where: { id: meal_plan_id },
      data: { status: "COMPLETED" },
    });

    return NextResponse.json({ prompt, orderItems });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to generate prompt" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const prompts = await prisma.orderPrompt.findMany({
      include: {
        meal_plan: {
          include: {
            days: {
              include: { dishes: { include: { dish: true } } },
              orderBy: { date: "asc" },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(prompts);
  } catch {
    return NextResponse.json({ error: "Failed to fetch prompts" }, { status: 500 });
  }
}
