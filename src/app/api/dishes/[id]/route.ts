import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const dish = await prisma.dish.findUnique({
      where: { id: params.id },
      include: {
        ingredients: { include: { ingredient: true } },
      },
    });
    if (!dish) return NextResponse.json({ error: "Dish not found" }, { status: 404 });
    return NextResponse.json(dish);
  } catch {
    return NextResponse.json({ error: "Failed to fetch dish" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const { name_en, name_hi, name_hi_roman, image_url, is_veg, category, ingredients } = body;

    // Delete existing ingredient links and recreate
    await prisma.dishIngredient.deleteMany({ where: { dish_id: params.id } });

    const dish = await prisma.dish.update({
      where: { id: params.id },
      data: {
        name_en,
        name_hi,
        name_hi_roman,
        image_url,
        is_veg,
        category,
        ingredients: {
          create: (ingredients || []).map((i: { ingredient_id: string; quantity_per_person: number; unit: string }) => ({
            ingredient_id: i.ingredient_id,
            quantity_per_person: i.quantity_per_person,
            unit: i.unit,
          })),
        },
      },
      include: {
        ingredients: { include: { ingredient: true } },
      },
    });
    return NextResponse.json(dish);
  } catch {
    return NextResponse.json({ error: "Failed to update dish" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.dish.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete dish" }, { status: 500 });
  }
}
