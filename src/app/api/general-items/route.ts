import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const items = await prisma.generalOrderItem.findMany({
      include: { ingredient: true },
      orderBy: { ingredient: { name_en: "asc" } },
    });
    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ error: "Failed to fetch general items" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const item = await prisma.generalOrderItem.create({
      data: body,
      include: { ingredient: true },
    });
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create general item" }, { status: 500 });
  }
}
