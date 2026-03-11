import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const mealPlan = await prisma.mealPlan.findUnique({
      where: { id: params.id },
      include: {
        days: {
          include: {
            dishes: { include: { dish: { include: { ingredients: { include: { ingredient: true } } } } } },
            kitchen_items: { include: { ingredient: true } },
          },
          orderBy: { date: "asc" },
        },
        prompt: true,
      },
    });
    if (!mealPlan) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(mealPlan);
  } catch {
    return NextResponse.json({ error: "Failed to fetch meal plan" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const mealPlan = await prisma.mealPlan.update({
      where: { id: params.id },
      data: { status: body.status },
    });
    return NextResponse.json(mealPlan);
  } catch {
    return NextResponse.json({ error: "Failed to update meal plan" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.mealPlan.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete meal plan" }, { status: 500 });
  }
}
