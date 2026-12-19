import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|pingdom|preview|facebookexternalhit|whatsapp|curl|wget|python-requests/i;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT_UA_PATTERN.test(ua)) {
    return NextResponse.json({ counted: false });
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: "Invalid saree id" }, { status: 400 });
  }

  const existing = await prisma.saree.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Saree not found" }, { status: 404 });
  }

  await prisma.saree.update({
    where: { id: existing.id },
    data: { viewsCount: { increment: 1 } },
  });

  return NextResponse.json({ counted: true });
}
