import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const item = await prisma.generalOrderItem.update({
      where: { id: params.id },
      data: body,
      include: { ingredient: true },
    });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: "Failed to update general item" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.generalOrderItem.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete general item" }, { status: 500 });
  }
}
