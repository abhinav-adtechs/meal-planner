import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const ingredients = await prisma.ingredient.findMany({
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
        ],
      },
      orderBy: [{ category: "asc" }, { name_en: "asc" }],
    });
    return NextResponse.json(ingredients);
  } catch {
    return NextResponse.json({ error: "Failed to fetch ingredients" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ingredient = await prisma.ingredient.create({ data: body });
    return NextResponse.json(ingredient, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create ingredient" }, { status: 500 });
  }
}
