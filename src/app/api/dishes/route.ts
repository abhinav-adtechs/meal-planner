import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const isVeg = searchParams.get("is_veg");

    const dishes = await prisma.dish.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name_en: { contains: search, mode: "insensitive" } },
                  { name_hi: { contains: search, mode: "insensitive" } },
                  { name_hi_roman: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
          category ? { category } : {},
          isVeg !== null && isVeg !== undefined ? { is_veg: isVeg === "true" } : {},
        ],
      },
      include: {
        ingredients: {
          include: {
            ingredient: true,
          },
        },
      },
      orderBy: { name_en: "asc" },
    });
    return NextResponse.json(dishes);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch dishes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name_en, name_hi, name_hi_roman, image_url, is_veg, category, ingredients } = body;

    const dish = await prisma.dish.create({
      data: {
        name_en,
        name_hi,
        name_hi_roman,
        image_url,
        is_veg: is_veg ?? true,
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
    return NextResponse.json(dish, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create dish" }, { status: 500 });
  }
}
