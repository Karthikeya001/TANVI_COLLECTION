import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|pingdom|preview|facebookexternalhit|whatsapp|curl|wget|python-requests/i;

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT_UA_PATTERN.test(ua)) {
    return NextResponse.json({ counted: false });
  }

  let body: { targetPath?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ counted: false }, { status: 400 });
  }

  const targetPath =
    typeof body.targetPath === "string" && body.targetPath.trim()
      ? body.targetPath.trim().slice(0, 200)
      : "/collections";

  await prisma.qrScan.create({
    data: { targetPath, source: "qr" },
  });

  return NextResponse.json({ counted: true }, { status: 201 });
}
