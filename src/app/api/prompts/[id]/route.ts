import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const prompt = await prisma.orderPrompt.update({
      where: { id: params.id },
      data: { sent_at: body.sent_at ? new Date(body.sent_at) : new Date() },
    });
    return NextResponse.json(prompt);
  } catch {
    return NextResponse.json({ error: "Failed to update prompt" }, { status: 500 });
  }
}
